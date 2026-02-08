import { customAlphabet } from 'nanoid'

const alphabet = 'abcdefghijklmnopqrstuvwxyz';

export const id = customAlphabet(alphabet, 10)
