import { createdAtOf } from "@/src/features/todo/domain/todo";
import { toDateKey } from "@/src/shared/utils/date";

export const DAILY_REWARD_LIMIT = 5;
export const MIN_TODO_AGE_MS = 5 * 60 * 1000;

export function canGetTodoReward(todoBefore, rewardLog, completedAt, todayKey) {
	if (todoBefore.done) {
		return false;
	}
	if (todoBefore.blockRewarded) {
		return false;
	}
	if (toDateKey(completedAt) !== todayKey) {
		return false;
	}
	const createdAt = createdAtOf(todoBefore);
	if (createdAt != null && completedAt - createdAt < MIN_TODO_AGE_MS) {
		return false;
	}
	const todayCount = rewardLog[todayKey] ?? 0;
	if (todayCount >= DAILY_REWARD_LIMIT) {
		return false;
	}
	return true;
}

export function giveTodoReward(rewards, todayKey) {
	const todayCount = rewards.log[todayKey] ?? 0;
	return {
		tickets: rewards.tickets + 1,
		blocks: rewards.blocks + 1,
		log: { ...rewards.log, [todayKey]: todayCount + 1 },
	};
}