import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';

// findBy/waitFor esperam até 3 s: com a suíte inteira sob carga (cobertura, CI), 1 s gerava falhas intermitentes
configure({ asyncUtilTimeout: 3000 });
