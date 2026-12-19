# Tanstack Query

    npm i @tanstack/react-query
    npm i @tanstack/react-query-devtools

# Tailwind CSS
npm install tailwindcss @tailwindcss/vite

**vite.config.ts**

    import { defineConfig } from 'vite'
    import tailwindcss from '@tailwindcss/vite'
    
    export default defineConfig({
    	plugins: [tailwindcss(),]
    })

**CSS**
    @import "tailwindcss";

# Shadcn
    npx shadcn@latest init --preset bJMSkfGi --template vite --pointer    
    npx shadcn@latest add
    npx shadcn@latest mcp init --client vscode

## Axios

    npm i axios

## Certificaat
    npm i vite-plugin-mkcert 
**vite.config.ts**
    import mkcert from "vite-plugin-mkcert";
    ...
    plugins: [react(),tailwindcss(),mkcert(),],
    