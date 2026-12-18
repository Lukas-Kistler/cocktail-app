import { mount } from 'svelte'
import '@fontsource/playfair-display/latin-500.css'
import '@fontsource/montserrat/latin-500.css'
import '@fontsource/montserrat/latin-600.css'
import '@fontsource/montserrat/latin-700.css'
import '@fontsource/lora/latin-400-italic.css'
import './app.css'
import App from './App.svelte'

export default mount(App, { target: document.getElementById('app') })
