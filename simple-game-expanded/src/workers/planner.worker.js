import { suggestCommands } from "../utils/planner";

self.onmessage = async (event) => {
    const { state, key, controller, requestId } = event.data;

    try {
        const commands = await suggestCommands(state, key, controller);
        self.postMessage({ success: true, commands, requestId });
    } catch (error) {
        self.postMessage({ success: false, error: error.message, requestId });
    }
};
