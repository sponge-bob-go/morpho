import ru from './ru.json';
import en from './en.json';

export type Language = 'ru' | 'en';
export type MessageKey = keyof typeof ru;
export const messages: Record<Language, Record<MessageKey, string>> = { ru, en };
