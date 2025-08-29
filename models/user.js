import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        validate(value) {
            if (!validator.isEmail(value)) {
                throw new Error('Email inválido');
            }
        },
    
    },

    password: {
        type: String,
        required: true,
        trim: true,
        minlength: 7,
        validate(value) {
            if (value.toLowerCase().includes('password')) {
                throw new Error('Senha inválida');
            }
        },
    },

    tokens: [
        {
            token: {
                type: String,
                required: true
            }
        }
    ],
}, {
    timestamps: true 
});


userSchema.virtual('contacts', {
    ref: 'Contact', 
    localField: '_id', 
    foreignField: 'owner' 
})



userSchema.statics.findByCredentials = async (email, password) => {
    const user = await User.findOne({ email });
    
    if (!user) {
        throw new Error('Não foi possível fazer o login')
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
        throw new Error('Senha inválida')
    }
    return user;
}


userSchema.methods.generateAuthToken = async function () {
    const user = this;
    const token = await jwt.sign({ _id: user._id.toString() }, process.env.JWT_SECRET); 
    user.tokens = user.tokens.concat({ token });
    await user.save();
    
    return token;
}


// necessário para não retornar a senha e os tokens do usuário quando ele for convertido em JSON
userSchema.methods.toJSON = function () {
    const user = this;
    const userObject = user.toObject(); // converte o objeto mongoose para um objeto javascript puro
    
    delete userObject.password; // remove a senha do objeto
    delete userObject.tokens; // remove os tokens do objeto

    
    return userObject; // retorna o objeto sem a senha e os tokens
}

// middleware para criptografar a senha 
userSchema.pre('save', async function (next) {
    const user = this;
    if (user.isModified('password')) {
        user.password = await bcrypt.hash(user.password, 8);
    }
    next(); // chama o próximo middleware
});


export const User = mongoose.model('User', userSchema);


