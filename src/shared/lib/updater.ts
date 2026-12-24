/** Changes React state based on its current value. */
export type Updater<Value> = (change: (current: Value) => Value) => void;
