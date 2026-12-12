// Ponto de compatibilidade central do FINANCI. As páginas importam módulos específicos em ./js/.
// Mantém disponíveis os serviços principais para extensões futuras.
export { auth, db } from './firebase.js';
export { requireUser, logout } from './js/auth.js';
export { listItems, saveItem, removeItem, payInstallment, undoInstallment } from './js/data.js';
export { money, dateBR, todayISO, addMonths } from './js/utils.js';
