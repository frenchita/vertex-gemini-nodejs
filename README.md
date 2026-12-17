# Gemini en Vertex AI desde Node.js

Genera una respuesta de soporte y clasifica el mismo ticket ficticio como JSON. Se conecta a Vertex AI con Application Default Credentials (ADC) y una cuenta de servicio, sin descargar una clave privada.

## Requisitos

- Node.js 22 o posterior, npm, Git y Google Cloud CLI.
- Bash en Linux, macOS o WSL. En Windows usá WSL e instalá ahí Node.js y la CLI.
- Proyecto de Google Cloud con facturación y un modelo Gemini compatible con salida estructurada en Vertex AI.
- Permisos para habilitar APIs, crear una cuenta de servicio y administrar sus roles, o asistencia de un administrador para esos pasos.

## Instalación

1. Cloná el repositorio y entrá a la carpeta:

```bash
git clone https://github.com/frenchita/vertex-gemini-nodejs.git
cd vertex-gemini-nodejs
```

2. Iniciá sesión en la CLI y elegí el proyecto. Reemplazá `TU_ID_DE_PROYECTO` por el ID real:

```bash
gcloud auth login
gcloud config set project TU_ID_DE_PROYECTO
gcloud services enable aiplatform.googleapis.com iamcredentials.googleapis.com
```

3. En IAM y administración > Cuentas de servicio, creá una cuenta de servicio con ID `vertex-gemini-demo`. Otorgale **Vertex AI User** (`roles/aiplatform.user`) en el proyecto. En los permisos de esa cuenta, otorgale a tu usuario **Service Account Token Creator** (`roles/iam.serviceAccountTokenCreator`). El otorgamiento de este último rol debe hacerse sobre la cuenta, no sobre todo el proyecto.

4. Configurá ADC. Si ya usás ADC para otro proyecto, guardá una copia del archivo existente antes de reemplazarlo. En el navegador, elegí el usuario con permiso de impersonación:

```bash
unset GOOGLE_APPLICATION_CREDENTIALS
gcloud auth application-default login --impersonate-service-account="vertex-gemini-demo@$(gcloud config get-value project).iam.gserviceaccount.com" --disable-quota-project
```

5. Instalá las dependencias y copiá los valores de ejemplo:

```bash
npm install
cp .env.example .env
```

## Configuración

Editá `.env`:

- `GOOGLE_CLOUD_PROJECT`: ID del proyecto seleccionado en la CLI, no su nombre visible.
- `GOOGLE_CLOUD_LOCATION`: `global` si el modelo está disponible en el endpoint global y tu organización lo permite. Si necesitás usar un endpoint regional, poné una región compatible con el modelo.
- `GEMINI_MODEL`: ID de un Gemini estable disponible en Vertex AI. Copialo de Model Garden después de verificar que soporte salida estructurada y esté disponible en la ubicación elegida.

No pongas claves, tokens ni rutas a archivos de credenciales en `.env`. El SDK usa ADC. En producción podés adjuntar al runtime una cuenta de servicio con permisos en lugar de reutilizar las credenciales locales.

## Ejecución y verificación

```bash
npm start --silent
```

Salida posible:

```text
TEXT: Thanks for letting us know. We'll look into the duplicate charge on your order.
JSON: {
  "category": "billing",
  "summary": "The customer was charged twice for the same order."
}
OK: structured response validated
```

El texto puede variar. La línea final indica que el JSON pasó la validación local. Para este ticket, la categoría esperada es `billing`.

## Estructura del proyecto

```text
.
├── .env.example    Plantilla de proyecto, ubicación y modelo.
├── .gitignore      Excluye la configuración local y las dependencias instaladas.
├── README.md       Instalación, configuración y prueba.
├── package.json    Dependencia del SDK, requisito de Node.js y script de arranque.
└── src/
    └── index.js    Hace dos llamadas a Gemini y valida la salida estructurada.
```

## Limpieza

El ejemplo no despliega infraestructura persistente. Cada ejecución hace dos solicitudes facturables a Vertex AI. Si creaste la cuenta de servicio exclusivamente para esta prueba, podés borrarla al terminar. Reemplazá `TU_ID_DE_PROYECTO` por el ID real y no ejecutes esto si otra aplicación usa la cuenta:

```bash
gcloud iam service-accounts delete vertex-gemini-demo@TU_ID_DE_PROYECTO.iam.gserviceaccount.com --project=TU_ID_DE_PROYECTO
```

Si reemplazaste unas ADC existentes para hacer la prueba, restaurá tu copia. No hace falta deshabilitar las APIs si el proyecto las comparte con otras aplicaciones.

## Solución de problemas

- `Could not load the default credentials.`: repetí la configuración de ADC en el mismo entorno y con el mismo usuario del sistema que ejecuta Node.js. Revisá si `GOOGLE_APPLICATION_CREDENTIALS` está apuntando a otro archivo.
- `PERMISSION_DENIED` o `iam.serviceAccounts.getAccessToken`: si falla la obtención del token, revisá Token Creator sobre la cuenta. Si falla la llamada al modelo, revisá Vertex AI User y el proyecto configurado.
- `NOT_FOUND` o `was not found or your project does not have access to it`: verificá que el ID del modelo exista y esté disponible para tu proyecto en esa ubicación.
- `Set GEMINI_MODEL in .env`: reemplazá el valor de ejemplo por el ID real del modelo. Si el mensaje nombra otra variable, completá ese campo en `.env`.
- `RESOURCE_EXHAUSTED`: revisá el detalle de cuota o capacidad. Si el problema es temporal, esperá antes de repetir la llamada.

## Licencia

Dominio público ([The Unlicense](https://unlicense.org)). Podés usar, copiar, modificar, distribuir y vender este código, para lo que quieras, sin pedir permiso y sin nombrar al autor. Ver [LICENSE](LICENSE).

---

📖 Tutorial completo: https://danielsegovia.com/tutoriales/gemini-vertex-ai-nodejs/
