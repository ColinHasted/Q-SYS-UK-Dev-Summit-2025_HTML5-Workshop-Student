# QSysAudioTools

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.1.4.

## Core address and access key

Copy the template, then set your Core's address and access key in `environment.ts`:

```bash
cp src/environments/environment.example.ts src/environments/environment.ts
```

The app does not build without this file. It is git-ignored, so your settings stay on your machine.

- `qsys.host`: Core IP or hostname. Uses `ws://` unless you include `wss://`, which needs a certificate the browser trusts.
- `qsys.apiKey`: QRC access key. Leave empty if the Core has no access control.

> **The access key is not secret from users of the app.** It is compiled into the JavaScript bundle, so anyone who can load the built app can read it. Over `ws://` it also crosses the network unencrypted. Host the app on a trusted network only, and don't publish `dist/`.

You can override the address with `?host=192.168.1.50` in the URL. The access key is only sent to the host set in `environment.ts`, so this works for other Cores only if they have no access control.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
