import { centralAIManagement } from "../utils/aiControllers";

self.onmessage = async (event) => {
    const { game, targetKey, nonTargetKey, requestId } = event.data;

    try {
        const updatedGame = await centralAIManagement(
            game,
            targetKey,
            nonTargetKey,
        );
        self.postMessage({ success: true, updatedGame, requestId });
    } catch (error) {
        self.postMessage({ success: false, error: error.message, requestId });
    }
};
