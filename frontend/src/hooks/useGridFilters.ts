import { useState } from 'react';
export const useGridFilters = () => { const [filters, setFilters] = useState(); return { filters, setFilters }; };