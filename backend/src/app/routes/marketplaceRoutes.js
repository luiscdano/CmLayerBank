import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { createProduct, listProducts } from '../controllers/marketplaceController.js';

const router = Router();
router.use(authenticate);
router.get('/products', listProducts);
router.post('/products', createProduct);
router.put('/products/:id', async (req, res) => {
  try {
    const item = await marketplaceService.updateProduct(req.params.id, req.body);
    if (!item) return res.status(404).json({ message: 'Producto no encontrado' });
    return res.json(item);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error actualizando producto' });
  }
});
router.delete('/products/:id', async (req, res) => {
  try {
    await marketplaceService.deleteProduct(req.params.id);
    return res.status(204).send();
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error eliminando producto' });
  }
});

export default router;
