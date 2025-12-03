import virtualBoxService from '../services/virtualBoxService.js';

const handle = async (res, fn, status = 200) => {
  try {
    const result = await fn();
    return res.status(status).json(result);
  } catch (error) {
    const code = error.status || 500;
    return res.status(code).json({ message: error.message || 'Error interno' });
  }
};

export const createBox = (req, res) => handle(res, () => virtualBoxService.createBox(req.user.id, req.body), 201);
export const listBoxes = (req, res) => handle(res, () => virtualBoxService.listBoxes(req.user.id));
export const getBox = (req, res) => handle(res, () => virtualBoxService.getBox(req.user.id, req.params.boxId));
export const addBoxMember = (req, res) => handle(res, () => virtualBoxService.addMember(req.user.id, req.params.boxId, req.body), 201);
export const proposeBoxTransaction = (req, res) => handle(res, () => virtualBoxService.proposeTransaction(req.user.id, req.params.boxId, req.body), 201);
export const approveBoxTransaction = (req, res) => handle(res, () => virtualBoxService.approveTransaction(req.user.id, req.params.boxId, req.params.transactionId, req.body));
