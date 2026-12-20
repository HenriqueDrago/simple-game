/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useRef, useState } from "react";
import { gameSpeeds } from "../utils/constants";
import { aiKeys, turnStatus } from "../utils/enums";
import { getCommandDelay } from "../utils/interactions";
import {
    advanceToInput,
    buildTimeline,
    getInputPlayer,
    isSamePoint,
    runPlan,
} from "../utils/planner";

export function usePlanner(game, setGame, applyRealCommand) {
    const [plan, setPlan] = useState(null);
    const [planBusy, setPlanBusy] = useState(false);
    const workerRef = useRef(null);
    const requestRef = useRef(0);
    const nextIdRef = useRef(1);
    const gameRef = useRef(game);
    useEffect(() => {
        gameRef.current = game;
    }, [game]);

    const isMatch = game.status !== turnStatus.SETUP && !!game.roundQueue;

    useEffect(() => {
        return () => workerRef.current?.terminate();
    }, []);

    const planRun = useMemo(
        () => (plan && isMatch ? runPlan(plan.base, plan.steps) : null),
        [plan?.base, plan?.steps, isMatch],
    );

    const planInSync = useMemo(
        () => !!planRun && isSamePoint(planRun.start, advanceToInput(game)),
        [planRun, game],
    );

    const planTimeline = useMemo(
        () => (planRun ? buildTimeline(planRun, plan.steps) : null),
        [planRun],
    );

    function getSelectedState() {
        if (!planRun || plan.selected === null) {
            return null;
        }
        if (plan.selected === -1) {
            return planRun.start;
        }
        if (typeof plan.selected === "number") {
            return planRun.results[plan.selected]?.state ?? null;
        }
        for (const group of planTimeline) {
            const item = group.items.find(
                (entry) => entry.kind === "auto" && entry.id === plan.selected,
            );
            if (item) {
                return item.state;
            }
        }
        return null;
    }
    const selectedState = getSelectedState();

    function newStep(player, command, source = null) {
        return { id: nextIdRef.current++, player, command, source };
    }

    function handlePlanStart() {
        setPlan((prev) => ({
            base: gameRef.current,
            steps: prev?.steps ?? [],
            selected: null,
            autoPlay: false,
        }));
    }

    function handlePlanClear() {
        requestRef.current++;
        setPlanBusy(false);
        setPlan({
            base: gameRef.current,
            steps: [],
            selected: null,
            autoPlay: false,
        });
    }

    function handlePlanRebase() {
        setPlan((prev) => (prev ? { ...prev, base: gameRef.current } : prev));
    }

    function handlePlanAdd(player, command, source = null) {
        setPlan((prev) =>
            prev
                ? {
                      ...prev,
                      steps: [...prev.steps, newStep(player, command, source)],
                      selected: prev.steps.length,
                  }
                : prev,
        );
    }

    function handlePlanEdit(index, command) {
        setPlan((prev) => ({
            ...prev,
            steps: prev.steps.map((step, i) =>
                i === index ? { ...step, command, source: null } : step,
            ),
        }));
    }

    function handlePlanRemove(index) {
        setPlan((prev) => ({
            ...prev,
            steps: prev.steps.filter((_, i) => i !== index),
            selected:
                typeof prev.selected !== "number" || prev.selected < index
                    ? prev.selected
                    : prev.selected === index
                      ? null
                      : prev.selected - 1,
        }));
    }

    function handlePlanSelect(index) {
        setPlan((prev) =>
            prev
                ? { ...prev, selected: prev.selected === index ? null : index }
                : prev,
        );
    }

    function handlePlanAutoPlay(autoPlay) {
        setPlan((prev) =>
            prev
                ? {
                      ...prev,
                      autoPlay,
                      notice: null,
                      selected: autoPlay ? null : prev.selected,
                  }
                : prev,
        );
    }

    function handlePlanSuggest(controller) {
        if (!planRun?.nextPlayer || planBusy || gameRef.current.progressMode) {
            return;
        }

        if (!workerRef.current) {
            workerRef.current = new Worker(
                new URL("../workers/planner.worker.js", import.meta.url),
                { type: "module" },
            );
        }

        const requestId = ++requestRef.current;
        const key = planRun.nextPlayer;
        const stepCount = plan.steps.length;
        setPlanBusy(true);

        workerRef.current.onmessage = (event) => {
            if (event.data.requestId !== requestRef.current) {
                return;
            }
            setPlanBusy(false);
            if (!event.data.success) {
                console.error("Planner AI failed:", event.data.error);
                return;
            }

            setPlan((prev) =>
                prev && prev.steps.length === stepCount
                    ? {
                          ...prev,
                          steps: [
                              ...prev.steps,
                              ...event.data.commands.map((command) =>
                                  newStep(key, command, controller),
                              ),
                          ],
                          selected:
                              event.data.commands.length > 0
                                  ? stepCount + event.data.commands.length - 1
                                  : prev.selected,
                      }
                    : prev,
            );
        };

        workerRef.current.postMessage({
            state: planRun.end,
            key,
            controller,
            requestId,
        });
    }

    function consumeSteps(count, base) {
        setPlan((prev) => ({
            ...prev,
            base,
            steps: prev.steps.slice(count),
            selected:
                typeof prev.selected !== "number" || prev.selected < count
                    ? null
                    : prev.selected - count,
        }));
    }

    function stopAutoPlay(notice) {
        setPlan((prev) => (prev ? { ...prev, autoPlay: false, notice } : prev));
    }

    useEffect(() => {
        if (!plan?.autoPlay || !planRun || game.paused) {
            return;
        }

        const later = (fn, delay = 0) => {
            const timer = setTimeout(fn, delay);
            return () => clearTimeout(timer);
        };

        if (!planInSync) {
            const real = advanceToInput(game);
            const reached = planRun.results.findIndex(
                (result) =>
                    result.status === "valid" &&
                    isSamePoint(result.state, real),
            );
            return reached !== -1
                ? later(() =>
                      consumeSteps(reached + 1, planRun.results[reached].state),
                  )
                : later(() => stopAutoPlay("The game left the plan"));
        }

        const player = getInputPlayer(game);
        if (!player || game.entities[player].controller !== aiKeys.HUMAN) {
            return;
        }

        const first = plan.steps[0];
        const result = planRun.results[0];
        if (!first) {
            return later(() => stopAutoPlay("The plan is done"));
        }
        if (result?.status !== "valid" || first.player !== player) {
            return later(() => stopAutoPlay("The next step can't be played"));
        }

        return later(
            () => {
                setGame((prev) =>
                    applyRealCommand(prev, player, first.command),
                );
                consumeSteps(1, result.state);
            },
            getCommandDelay(game.entities[player], first.command) *
                gameSpeeds[game.speed].mod,
        );
    }, [plan, planRun, planInSync, game]);

    return {
        plan,
        planRun,
        planTimeline,
        planInSync,
        planBusy,
        planSelectedState: selectedState,
        handlePlanStart,
        handlePlanRebase,
        handlePlanClear,
        handlePlanAdd,
        handlePlanEdit,
        handlePlanRemove,
        handlePlanSelect,
        handlePlanAutoPlay,
        handlePlanSuggest,
    };
}
