import DrawerNavigator from "./src/components/DrawerNavigator";
import LoginStackNavigator from './src/components/LoginStackNavigator';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from "react-native-paper";
import { NavigationContainer } from "@react-navigation/native";
import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './src/utils/firebase-init';
import { useDispatch, useSelector } from 'react-redux';
import { setUsuarioLogado } from './src/slices/usuarioSlice';
import useAuthService from "./src/services/loginService";

export default function App() {
  const dispatch = useDispatch();
  const usuarioLogado = useSelector((state) => state.usuario?.usuarioLogado);
  const { buscarUsuario } = useAuthService()

  async function registrarOnAuthChanged() {
    onAuthStateChanged(auth, async (usuario) => {
      if (usuario && usuario.emailVerified) {
        const usuarioAutenticado = await buscarUsuario(usuario.uid)
        if (usuarioAutenticado) {
          dispatch(setUsuarioLogado(usuarioAutenticado));
        } else {
          throw new Error("Dados do usuário não encontrados no banco de dados.");
        }
      } else {
        dispatch(setUsuarioLogado(null));
      }
    });
  }

  async function logout() {
    await auth.signOut();
  }

  useEffect(() => {
    registrarOnAuthChanged();
  }, [])

  return (
    <GestureHandlerRootView>
      <NavigationContainer>
        <PaperProvider>
          {
            usuarioLogado ?
              <DrawerNavigator handleLogout={logout} />
              :
              <LoginStackNavigator />
          }
        </PaperProvider>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
