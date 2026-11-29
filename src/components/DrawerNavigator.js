import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList, DrawerItem } from '@react-navigation/drawer';
import { MaterialIcons } from '@expo/vector-icons';
import MainStackNavigator from './MainStackNavigator';
import { useDispatch, useSelector } from 'react-redux';
import { Alert, TouchableOpacity, View } from 'react-native';
import { Text, Avatar, ActivityIndicator } from 'react-native-paper';
import { useState } from 'react';
import { launchCameraAsync, launchImageLibraryAsync, requestCameraPermissionsAsync } from 'expo-image-picker';
import { fileUpload } from '../utils/supabase-init';
import { setUsuarioLogado } from '../slices/usuarioSlice';
import { Usuario } from '../models/Usuario';
import useAuthService from '../services/loginService';

const Drawer = createDrawerNavigator();
function DrawerContent(props) {
    const usuarioLogado = useSelector((state) => state.usuario?.usuarioLogado);
    const [carregando, setCarregando] = useState(false)

    const { atualizarPerfil } = useAuthService()
    const dispatch = useDispatch();

    const nome = usuarioLogado ? usuarioLogado.getNome() : '';
    const email = usuarioLogado ? usuarioLogado.getEmail() : '';
    const urlImagem = usuarioLogado ? usuarioLogado?.getUrlImagem() : null;

    async function handleImageUpload() {
        const { granted } = await requestCameraPermissionsAsync();
        if (!granted) return Alert.alert("Permissão Negada", "Você precisa liberar a câmera para alterar a sua foto de perfil.")

        try {
            setCarregando(true)
            const opcoes = {
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.7,
                base64: true
            }
            const result = await launchImageLibraryAsync(opcoes)
            // const result = await launchCameraAsync(opcoes)

            if (!result.canceled) {
                const image = result.assets[0];
                const arquivoUpload = {
                    uri: image.uri,
                    mimeType: image.mimeType,
                    base64: image.base64
                }
                const url = await fileUpload(arquivoUpload, usuarioLogado.getId())
                const novoUsuario = new Usuario({ ...usuarioLogado, "urlImagem": url })
                const usuarioAtualizado = await atualizarPerfil(novoUsuario)
                dispatch(setUsuarioLogado(usuarioAtualizado));
            }
        } catch (err) {
            alert("Erro ao alterar a imagem de perfil.")
        } finally {
            setCarregando(false)
        }

    }

    return (
        <DrawerContentScrollView {...props}>
            {usuarioLogado && (
                <View>
                    <TouchableOpacity onPress={handleImageUpload} disabled={carregando}>
                        {carregando ? (
                            <ActivityIndicator animating={true} size="small" />
                        ) : urlImagem ? (
                            <Avatar.Image size={48} source={{ uri: urlImagem }} />
                        ) : (
                            <Avatar.Text
                                size={48}
                                label={nome.length >= 2 ? nome.substring(0, 2).toUpperCase() : 'US'}
                            />
                        )}
                    </TouchableOpacity>
                    <View>
                        <Text variant="titleMedium">{nome}</Text>
                        <Text variant="bodySmall">{email}</Text>
                    </View>
                </View>
            )}
            <DrawerItemList {...props} />
            <DrawerItem
                label="Logout"
                icon={() => (
                    <MaterialIcons name='logout' size={24} color='red' />
                )}
                onPress={() => props.handleLogout()}
            />
        </DrawerContentScrollView>
    )
}

function DrawerNavigator(props) {

    return (
        <Drawer.Navigator
            initialRouteName='Home'
            drawerContent={(navProps) => <DrawerContent {...navProps} handleLogout={props.handleLogout} />}>
            <Drawer.Screen name="Home" component={MainStackNavigator}
                options={{
                    drawerLabel: "Início",
                    headerTitle: "Início",
                    drawerIcon: () => (
                        <MaterialIcons name='home' size={24} color="black" />
                    )
                }}
            />
        </Drawer.Navigator>
    );
}

export default DrawerNavigator;