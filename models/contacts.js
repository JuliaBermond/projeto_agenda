import mongoose from "mongoose";
import validator from "validator";


const contactSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true,
        maxLength: 50
    },

    surname: {
        type: String,
        required: true,
        trim: true,
        maxLength: 50
    },

    phonenumber: {
        type: String,
        required: false,
        default: null,
        validate(value) {
            if (!validator.isMobilePhone(value, 'pt-BR')) {
                throw new Error('Telefone inválido');
            }
        }
        
    },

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

    owner:{
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User' // referencia o modelo User
    }
}, {
    timestamps: true 
});

export const Contact = mongoose.model('Contact', contactSchema);





