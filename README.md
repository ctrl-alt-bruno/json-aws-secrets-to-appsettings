# JSON AWS Secrets → appsettings (.NET)

Extensão do VS Code para converter JSON **flat** do **AWS Secrets Manager**
em JSON **hierárquico** no formato do `appsettings.json` do .NET — e vice-versa.

Usa o separador padrão do .NET: `__`.

---

## ✨ Funcionalidades

- ✅ Flat → Hierárquico (AWS Secrets → appsettings)
- ✅ Hierárquico → Flat (appsettings → AWS Secrets)
- ✅ Ordenação automática das chaves
- ✅ Funciona com seleção ou arquivo inteiro
- ✅ Compatível com o binder de configuração do .NET

---

## 🔧 Exemplo

### Entrada (AWS Secrets Manager)

```json
{
  "ConnectionStrings__Default": "Server=localhost",
  "Jwt__Issuer": "my-app",
  "Jwt__Audience": "my-app",
  "Serilog__MinimumLevel__Default": "Information"
}
