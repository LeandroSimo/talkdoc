import type { Config } from 'jest'
import nextJest from 'next/jest.js'
 
const createJestConfig = nextJest({
  // Forneça o caminho para o seu app Next.js para carregar os arquivos next.config.js e .env no seu ambiente de teste
  dir: './',
})
 
// Adicione qualquer configuração customizada para ser passada ao Jest
const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    // Lida com os aliases de módulo
    '^@/(.*)$': '<rootDir>/src/$1',
  },
}
 
// createJestConfig é exportado desta forma para garantir que next/jest possa carregar a configuração do Next.js, que é assíncrona
export default createJestConfig(config)
