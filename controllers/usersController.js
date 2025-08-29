import jwt from 'jsonwebtoken'; 
import {User} from '../models/user.js'; 

export const agenda = (req, res) => {
    const formType = req.query.formType || null;

    res.render('index', {
        erro: null,
        sucess: null,
        formType,
        isAuthenticated: false
    });
};

export const createUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).render('index', {
                erro: 'Usuário já cadastrado. Registre-se com outro email.',
                sucess: null,
                formType: 'register'
            });
        }

        if (!email && !password) {
            return res.status(400).render('index', {
                erro: 'Registre o email e a senha corretamente.',
                sucess: null,
                formType: 'register'
            });
        }

        if (!email) {
            return res.status(400).render('index', {
                erro: 'Registre o email corretamente.',
                sucess: null,
                formType: 'register'
            });
        }

        if (!password || password.length < 6) {
            return res.status(400).render('index', {
                erro: 'Registre a senha corretamente. Ela precisa ter mais de 6 caracteres.',
                sucess: null,
                formType: 'register'
            });
        }

        // Cria e salva o usuário
        const user = new User({ email, password });
        await user.save();

        const token = await user.generateAuthToken();

        res.status(200).render('index', {
            erro: null,
            sucess: 'Conta criada com sucesso!',
            formType: 'login' 
        });

    } catch (error) {
        console.error('Erro ao criar usuário:', error);
        res.status(500).render('index', {
            erro: 'Erro no servidor. Tente novamente mais tarde.',
            sucess: null,
            formType: 'register'
        });
    }
};


export const logUserIn = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByCredentials(email, password);
    const token = await user.generateAuthToken();

    // Salva o token no cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24 // 1 dia
    });

    
    res.redirect('/app');

  } catch (error) {
    res.status(400).render('index', {
      erro: 'E-mail e/ou senha incorretos.',
      sucess: null,
      formType: 'login'
    });
  }
};

  
export const logUserOut = async (req, res) => {
    try {
        req.user.tokens = req.user.tokens.filter(token => {
            return token.token !== req.token // remove o token do usuário
        })

        await req.user.save() // salva o usuário com o token removido

        res.clearCookie('token')
        
        res.redirect('/')
    } catch (error) {
        res.status(500).send(error)
    }
}

export const logUserAllOut = async (req, res) => {
    try {
        req.user.tokens = [] // remove todos os tokens do usuário
        await req.user.save() // salva o usuário com os tokens removidos
        res.send()
    } catch (error) {
        res.status(500).send(error)
    }
}

export const getProfile = async (req, res) =>{
    try{
        res.send(req.user) 
    }catch(error){
        res.status(500).send(error)
    }
}


export const updateUser = async (req, res) => {

    const updates = Object.keys(req.body);
    const allowedUpdates = ['name', 'age', 'email', 'password'];
    const isValidOperation = updates.every(update => allowedUpdates.includes(update));

    if (!isValidOperation) {
        return res.status(400).send({ error: 'Campos de atualização inválidos.' });
    }

    try {
        updates.forEach(update => {
            // Atualiza apenas os campos presentes no req.body
            req.user[update] = req.body[update];
        });

        await req.user.save(); 

        res.send(req.user);
    } catch (error) {
        res.status(400).send(error); 
    }
};

export const deleteUser = async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.user._id);
        if (!deletedUser) {
            return res.status(404).send({ error: 'Usuário não encontrado.' });
        }
        res.send(deletedUser);
        
    } catch (error) {
        res.status(500).send({ error: 'Erro interno', details: error.message });
    }
};


