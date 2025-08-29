import express from 'express';
import { agenda, createUser, logUserIn, logUserOut } from '../controllers/usersController.js';
import { auth } from '../middleware/auth.js';
import { Contact } from '../models/contacts.js'; 
import { paginate } from '../middleware/paginate.js';


const router = express.Router();

router.get('/', agenda);

router.get('/app', auth, paginate(Contact), async (req, res) => {
    res.render('app', {
      isAuthenticated: true,
      erro: null,
      sucess: null,
      contacts: res.paginatedResults.results,
      currentPage: res.paginatedResults.currentPage,
      totalPages: res.paginatedResults.totalPages 
    })
  })

  
router.post('/createuser', createUser);
router.post('/users/login', logUserIn);
router.post('/users/logout', auth, logUserOut);

export default router;