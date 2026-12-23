---
description: >-
  This section contains utilities to manage file paths and URLs within your project, ensuring consistent path generation from the project root and handling Git URLs for files.
---

# Paths and URLs

---

```typescript
import * as util from "#core/util"
```

## `rootPath`

Returns an absolute path from the root of your project (the current working directory).

```ts
const absolutePath = util.rootPath("data", "sqlite3.db")
```

---

## `relativeRootPath`

Returns the path of a file relative to the root of your project.

---

## `srcPath`

Returns an absolute path in the `src` folder, or in `dist` when the built project runs.

```ts
const commandsDirectory = util.srcPath("commands")
```

---

## `packageJSON`

Loads and parses the project's `package.json` file as an object. This can be used to inspect dependencies and other metadata within your project.

### Example:

```ts
console.log(util.packageJSON.version) // Outputs the project version from package.json
```

---

## `getDatabaseDriverName`

Returns `"pg"`, `"mysql2"` or `"sqlite3"` according to the dependencies of `package.json`, or `null` if there is no database driver.

```ts
const driverName = util.getDatabaseDriverName()
```

---

## `convertDistPathToSrc`

Converts a file path from the `dist` folder (typically used for compiled JavaScript) to the equivalent `src` folder (TypeScript source).

### Parameters:

- **`path`**: The file path to convert.

### Example:

```ts
const sourcePath = util.convertDistPathToSrc("dist/index.js") // Converts to "src/index.ts"
```

---

## `getFileGitURL`

Generates a GitHub URL for a specific file, using the current branch and remote. This utility is helpful for referencing files in your GitHub repository.

### Parameters:

- **`filepath`**: The path of the file to generate a GitHub URL for.

### Example:

```ts
const gitURL = await util.getFileGitURL("src/index.ts")
// Example output: "https://github.com/your-repo/blob/main/src/index.ts"
```

### Returns:

- A URL string pointing to the file in the repository, or `undefined` if it cannot generate the URL.

---
