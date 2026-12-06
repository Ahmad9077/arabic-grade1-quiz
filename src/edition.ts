import { EDITIONS, type EditionId } from './data/catalog'

// The page says which edition it is: index.html is the main one, saud/index.html marks its
// root with data-edition="saud". Everything else is shared.
const root = typeof document === 'undefined' ? null : document.getElementById('root')

export const EDITION_ID: EditionId = root?.dataset.edition === 'saud' ? 'saud' : 'main'
export const EDITION = EDITIONS[EDITION_ID]
export const QUIZ_ID = EDITION.quizId

/** Where public files (audio) live when this page sits in a subfolder (saud/ sets "../"). */
export const APP_ROOT: string | undefined = root?.dataset.appRoot
