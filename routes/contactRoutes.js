import express from 'express';
import {
  listContacts,
  renderCreateForm,
  createContact,
  renderEditForm,
  updateContact,
  deleteContact
} from '../controllers/contactController.js';
import { auth } from '../middleware/auth.js';
import { paginate } from '../middleware/paginate.js';
import { Contact } from '../models/contacts.js';


const router = express.Router();

router.get('/app', auth, paginate(Contact), listContacts);
router.get('/new', auth, renderCreateForm);
router.post('/', auth, createContact);
router.get('/:id/edit', auth, renderEditForm);
router.put('/:id', auth, updateContact);
router.delete('/:id', auth, deleteContact);

export default router;
