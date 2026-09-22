import { useState } from 'react';
export const useDivyaMarga = () => { const [state, setState] = useState(); return { state, setState }; };