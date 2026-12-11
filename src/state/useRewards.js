import { useAtom } from "jotai";
import { loadRewards, saveRewards } from "@/src/infrastructure/rewardStorage";
import { persistedAtom } from "./persistedAtom";

const STARTING_TICKETS = 2;
const STARTING_BLOCKS = 10;

function toCount(value) {
	if (typeof value === "number" && value >= 0) {
		return Math.floor(value);
	}
	return 0;
}

function normalizeRewards(raw) {
	if (raw == null || typeof raw !== "object") {
        return { tickets: STARTING_TICKETS, blocks: STARTING_BLOCKS, log: {} };
	}
	return {
		tickets: toCount(raw.tickets),
		blocks: toCount(raw.blocks),
		log: raw.log != null && typeof raw.log === "object" ? raw.log : {},
	};
}

export const rewardAtom = persistedAtom(loadRewards, normalizeRewards, saveRewards, "할 일 보상");

export function useRewards() {
	const [rewards, setRewards] = useAtom(rewardAtom);

	const spendTicket = () => {
		if (rewards == null || rewards.tickets <= 0) {
			return false;
		}
		setRewards({ ...rewards, tickets: rewards.tickets - 1 });
		return true;
	};

	const spendBlock = () => {
		setRewards((prev) => ({ ...prev, blocks: Math.max(0, prev.blocks - 1) }));
	};

	return {
		loaded: rewards != null,
		tickets: rewards?.tickets ?? 0,
		blocks: rewards?.blocks ?? 0,
		log: rewards?.log ?? {},
		spendTicket,
		spendBlock,
	};
}