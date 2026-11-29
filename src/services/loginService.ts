import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    sendEmailVerification,
    signOut
} from 'firebase/auth';
import { auth } from '../utils/firebase-init';
import { Usuario } from '../models/Usuario';
import { UsuarioRepository } from '../repositories/UsuarioRepository';

const repository = new UsuarioRepository();

function useAuthService() {

    const cadastrarEmailSenha = async (usuario: Usuario): Promise<void> => {
        try {
            if (!usuario.getSenha()) throw new Error("Senha é obrigatória para o cadastro.");

            const userCredential = await createUserWithEmailAndPassword(auth, usuario.getEmail(), usuario.getSenha());
            usuario.setId(userCredential.user.uid);

            await repository.salvar(usuario);

            await sendEmailVerification(userCredential.user);
            await signOut(auth);

        } catch (error) {
            throw error;
        }
    }

    const loginEmailSenha = async (usuario: Usuario): Promise<void> => {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, usuario.getEmail(), usuario.getSenha());

            if (!userCredential.user.emailVerified) {
                await signOut(auth);
                throw new Error("Confirme seu e-mail através do link enviado antes de acessar o aplicativo.");
            }

        } catch (error) {
            throw error;
        }
    }

    const buscarUsuario = async (id: string): Promise<Usuario> => {
        try {
            const usuarioBusca = repository.buscarId(id)
            return usuarioBusca
        } catch (error) {
            throw error;
        }
    }

    const atualizarPerfil = async (usuario: Usuario): Promise<Usuario> => {
        try {
            const usuarioAtualizado = repository.salvar(usuario)
            return usuarioAtualizado
        } catch (error) {
            throw error;
        }
    }

    const recuperarSenha = async (email: string): Promise<void> => {
        try {
            await sendPasswordResetEmail(auth, email);
        } catch (error) {
            throw error;
        }
    }

    return { cadastrarEmailSenha, loginEmailSenha, recuperarSenha, buscarUsuario, atualizarPerfil };
}

export default useAuthService;