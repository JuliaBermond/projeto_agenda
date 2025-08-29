import { Contact } from '../models/contacts.js';
import { User } from '../models/user.js';

//Listar contatos
export const listContacts = async (req, res) => {
  res.render('app', {
    contacts: res.paginatedResults.results,
    currentPage: res.paginatedResults.currentPage,
    totalPages: res.paginatedResults.totalPages,
    isAuthenticated: true
  });
};

// Renderizar formulário de criação
export const renderCreateForm = (req, res) => {
  res.render('contact-form', {
    contact: null,
    erro: null,
    mode: 'create'
  });
};

//Criar contato
export const createContact = async (req, res) => {
  try {
    const existing = await Contact.findOne({ email: req.body.email, owner: req.user._id });

    if (existing) {
      return res.status(400).render('contact-form', {
        contact: req.body,
        erro: 'Você já cadastrou esse contato.',
        mode: 'create'
      });
    }

    const contact = new Contact({ ...req.body, owner: req.user._id });
    await contact.save();
    res.redirect('/app');
    
  } catch (error) {

    let errorMessage = 'Erro ao criar contato.';

    if (error.name === 'ValidationError') {
      errorMessage = Object.values(error.errors).map(e => e.message).join(', ');
    }

    res.status(400).render('contact-form', {
      contact: req.body,
      erro: errorMessage,
      mode: 'create'
    });
  }
};

// Renderizar formulário de edição
export const renderEditForm = async (req, res) => {
  const contact = await Contact.findOne({ _id: req.params.id, owner: req.user._id });
  if (!contact) return res.status(404).send("Contato não encontrado");

  res.render('contact-form', {
    contact,
    erro: null,
    mode: 'edit'
  });
};

//Atualizar contato
export const updateContact = async (req, res) => {
  try {
  
    const existing = await Contact.findOne({
      email: req.body.email,
      owner: req.user._id,
      _id: { $ne: req.params.id } 
    });

    if (existing) {
      return res.status(400).render('contact-form', {
        contact: { ...req.body, _id: req.params.id },
        erro: 'Você já cadastrou esse contato.',
        mode: 'edit'
      });
    }

    await Contact.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      req.body,
      { runValidators: true }
    );

    res.redirect('/app');
  } catch (error) {
    let errorMessage = 'Erro ao editar o contato.';

    if (error.name === 'ValidationError') {
      errorMessage = Object.values(error.errors).map(e => e.message).join(', ');
    }

    res.status(400).render('contact-form', {
      contact: { ...req.body, _id: req.params.id },
      erro: errorMessage,
      mode: 'edit'
    });
  }
};


// Excluir contato
export const deleteContact = async (req, res) => {
  await Contact.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  res.redirect('/app');
};

