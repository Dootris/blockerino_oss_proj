export function startDay(dayLog, todayKey, depth) {
	const newLog = { ...(dayLog ?? {}) };
	if (newLog[todayKey] == null) {
		newLog[todayKey] = { start: depth, end: depth };
	}
	return newLog;
}

export function recordDepth(dayLog, todayKey, depth) {
	const newLog = startDay(dayLog, todayKey, depth);
	newLog[todayKey] = { ...newLog[todayKey], end: depth };
	return newLog;
}

export function findLastDay(dayLog, todayKey) {
	const keys = Object.keys(dayLog).filter((key) => key < todayKey).sort();
	if (keys.length == 0) {
		return null;
	}
	return keys[keys.length - 1];
}

export function shortDate(key) {
	const parts = key.split("-");
	return `${Number(parts[1])}/${Number(parts[2])}`;
}