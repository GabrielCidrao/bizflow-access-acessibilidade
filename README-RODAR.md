# BizFlow Access - Interface atualizada

Correções aplicadas:
- Projeto ajustado para Expo SDK 54.
- `main` corrigido para `expo/AppEntry`.
- Dependências `expo-asset`, `expo-font` e `react-native-safe-area-context` incluídas.
- Removido qualquer uso de `expo-status-bar` como plugin no app.json.
- Categorias do cardápio corrigidas para não ficarem cortadas na tela.

## Como rodar

Entre na pasta do projeto:

```powershell
cd C:\Users\Cliente\Downloads\bizflow-app-atualizado-corrigido\bizflow-app-atualizado
```

Instale tudo novamente:

```powershell
npm install
npx expo install --fix
npx expo start -c
```

Se estiver no celular, feche o Expo Go e escaneie o QR Code novamente.
