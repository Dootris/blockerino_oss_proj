import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const highScoresKey = "HIGH_SCORES";

function createHighScoreId() {
    // too big?
    return Crypto.randomUUID();
}

async function getHighScoreKeys() {
    const value = await AsyncStorage.getItem(highScoresKey);
    if (value == null) {
        return [];
    }
    return JSON.parse(value);
}

export async function getHighScores(gameMode, filterZeroes = true, sort = true, limit = 0) {
    const keys = await getHighScoreKeys();
    let scores = [];
    for (const key of keys) {
        const entry = await AsyncStorage.getItem(key);
        if (!entry)
            continue;
        const score = JSON.parse(entry);
        if (gameMode == score.type && (!filterZeroes || score.score != 0))
            scores.push(score);
    }
    if (sort)
        scores.sort((a, b) => -(a.score - b.score))
    if (limit > 0 && scores.length > limit)
        scores = scores.splice(0, limit);
    return scores;
}

export async function updateHighScore(key, score) {
    AsyncStorage.setItem(key, JSON.stringify(score));
}

export async function createHighScore(score) {
    const highScoreKeys = await getHighScoreKeys();
    const id = createHighScoreId();
    highScoreKeys.push(id);
    AsyncStorage.setItem(highScoresKey, JSON.stringify(highScoreKeys));
    AsyncStorage.setItem(id, JSON.stringify(score));
    return id;
}