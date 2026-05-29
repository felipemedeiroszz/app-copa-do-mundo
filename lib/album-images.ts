// Mapeamento de países para seus códigos de figurinhas
// Baseado na estrutura de pastas em public/album
import type { Player } from './types'

export interface CountryAlbum {
  code: string
  name: string
  folder: string
  stickerCount: number
  flag_url?: string
  type: 'country' | 'special'
  skipStickers?: number[]
}

export const COUNTRY_ALBUMS: CountryAlbum[] = [
  // Coleções Especiais (primeiro para ordem)
  { code: 'FWC', name: 'FIFA World Cup', folder: 'fifa', stickerCount: 20, type: 'special', skipStickers: [4], flag_url: '/album/fifa/fwc4.png' },
  { code: 'LEG', name: 'Legends', folder: 'legends', stickerCount: 10, type: 'special', flag_url: '/album/legends/capa.png' },
  { code: 'ROK', name: 'Rookies', folder: 'rookies', stickerCount: 10, type: 'special', flag_url: '/album/rookies/capa.png' },
  { code: 'CC', name: 'Coca-Cola', folder: 'coca-cola', stickerCount: 14, type: 'special', skipStickers: [0], flag_url: '/album/coca-cola/cc0.png' },
  
  // Países FIFA World Cup (48) - flag_url = prefix + '1.png'
  { code: 'ARG', name: 'Argentina', folder: 'argentina', stickerCount: 20, type: 'country', flag_url: '/album/argentina/arg1.png' },
  { code: 'AUS', name: 'Austrália', folder: 'australia', stickerCount: 20, type: 'country', flag_url: '/album/australia/aus1.png' },
  { code: 'BEL', name: 'Bélgica', folder: 'belgica', stickerCount: 20, type: 'country', flag_url: '/album/belgica/bel1.png' },
  { code: 'BRA', name: 'Brasil', folder: 'brasil', stickerCount: 20, type: 'country', flag_url: '/album/brasil/bra1.png' },
  { code: 'CAN', name: 'Canadá', folder: 'canada', stickerCount: 20, type: 'country', flag_url: '/album/canada/can1.png' },
  { code: 'CMR', name: 'Camarões', folder: 'camarões', stickerCount: 20, type: 'country', flag_url: '/album/camarões/cmr1.png' },
  { code: 'COL', name: 'Colômbia', folder: 'colombia', stickerCount: 20, type: 'country', flag_url: '/album/colombia/col1.png' },
  { code: 'CRO', name: 'Croácia', folder: 'croacia', stickerCount: 20, type: 'country', flag_url: '/album/croacia/cro1.png' },
  { code: 'DEN', name: 'Dinamarca', folder: 'dinamarca', stickerCount: 20, type: 'country', flag_url: '/album/dinamarca/den1.png' },
  { code: 'ECU', name: 'Equador', folder: 'equador', stickerCount: 20, type: 'country', flag_url: '/album/equador/ecu1.png' },
  { code: 'ENG', name: 'Inglaterra', folder: 'inglaterra', stickerCount: 20, type: 'country', flag_url: '/album/inglaterra/eng1.png' },
  { code: 'ESP', name: 'Espanha', folder: 'espanha', stickerCount: 20, type: 'country', flag_url: '/album/espanha/esp1.png' },
  { code: 'FRA', name: 'França', folder: 'frança', stickerCount: 20, type: 'country', flag_url: '/album/frança/fra1.png' },
  { code: 'GER', name: 'Alemanha', folder: 'alemanha', stickerCount: 20, type: 'country', flag_url: '/album/alemanha/ger1.png' },
  { code: 'GHA', name: 'Gana', folder: 'gana', stickerCount: 20, type: 'country', flag_url: '/album/gana/gha1.png' },
  { code: 'NED', name: 'Holanda', folder: 'holanda', stickerCount: 20, type: 'country', flag_url: '/album/holanda/ned1.png' },
  { code: 'IRN', name: 'Irã', folder: 'irã', stickerCount: 20, type: 'country', flag_url: '/album/irã/irn1.png' },
  { code: 'ITA', name: 'Itália', folder: 'italia', stickerCount: 20, type: 'country', flag_url: '/album/italia/ita1.png' },
  { code: 'JPN', name: 'Japão', folder: 'japão', stickerCount: 20, type: 'country', flag_url: '/album/japão/jpn1.png' },
  { code: 'KOR', name: 'Coreia do Sul', folder: 'coreia-sul', stickerCount: 20, type: 'country', flag_url: '/album/coreia-sul/kor1.png' },
  { code: 'MAR', name: 'Marrocos', folder: 'marrocos', stickerCount: 20, type: 'country', flag_url: '/album/marrocos/mar1.png' },
  { code: 'MEX', name: 'México', folder: 'mexico', stickerCount: 20, type: 'country', flag_url: '/album/mexico/mex1.png' },
  { code: 'NGA', name: 'Nigéria', folder: 'nigéria', stickerCount: 20, type: 'country', flag_url: '/album/nigéria/nga1.png' },
  { code: 'NOR', name: 'Noruega', folder: 'noruega', stickerCount: 20, type: 'country', flag_url: '/album/noruega/nor1.png' },
  { code: 'PAR', name: 'Paraguai', folder: 'paraguai', stickerCount: 20, type: 'country', flag_url: '/album/paraguai/par1.png' },
  { code: 'PER', name: 'Peru', folder: 'peru', stickerCount: 20, type: 'country', flag_url: '/album/peru/per1.png' },
  { code: 'POL', name: 'Polônia', folder: 'polônia', stickerCount: 20, type: 'country', flag_url: '/album/polônia/pol1.png' },
  { code: 'POR', name: 'Portugal', folder: 'portugal', stickerCount: 20, type: 'country', flag_url: '/album/portugal/por1.png' },
  { code: 'QAT', name: 'Qatar', folder: 'qatar', stickerCount: 20, type: 'country', flag_url: '/album/qatar/qat1.png' },
  { code: 'KSA', name: 'Arábia Saudita', folder: 'arábia-saudita', stickerCount: 20, type: 'country', flag_url: '/album/arábia-saudita/ksa1.png' },
  { code: 'SEN', name: 'Senegal', folder: 'senegal', stickerCount: 20, type: 'country', flag_url: '/album/senegal/sen1.png' },
  { code: 'SRB', name: 'Sérvia', folder: 'sérvia', stickerCount: 20, type: 'country', flag_url: '/album/sérvia/srb1.png' },
  { code: 'SUI', name: 'Suíça', folder: 'suíça', stickerCount: 20, type: 'country', flag_url: '/album/suíça/sui1.png' },
  { code: 'TUN', name: 'Tunísia', folder: 'tunísia', stickerCount: 20, type: 'country', flag_url: '/album/tunísia/tun1.png' },
  { code: 'TUR', name: 'Turquia', folder: 'turquia', stickerCount: 20, type: 'country', flag_url: '/album/turquia/tur1.png' },
  { code: 'USA', name: 'Estados Unidos', folder: 'estados-unidos', stickerCount: 20, type: 'country', flag_url: '/album/estados-unidos/usa1.png' },
  { code: 'URU', name: 'Uruguai', folder: 'uruguay', stickerCount: 20, type: 'country', flag_url: '/album/uruguay/uru1.png' },
  { code: 'WAL', name: 'País de Gales', folder: 'país-de-gales', stickerCount: 20, type: 'country', flag_url: '/album/país-de-gales/wal1.png' },
  { code: 'AUT', name: 'Áustria', folder: 'austria', stickerCount: 20, type: 'country', flag_url: '/album/austria/aut1.png' },
  { code: 'SWE', name: 'Suécia', folder: 'suécia', stickerCount: 20, type: 'country', flag_url: '/album/suécia/swe1.png' },
  { code: 'UKR', name: 'Ucrânia', folder: 'ucrânia', stickerCount: 20, type: 'country', flag_url: '/album/ucrânia/ukr1.png' },
  { code: 'VEN', name: 'Venezuela', folder: 'venezuela', stickerCount: 20, type: 'country', flag_url: '/album/venezuela/ven1.png' },
  { code: 'CRC', name: 'Costa Rica', folder: 'costa-rica', stickerCount: 20, type: 'country', flag_url: '/album/costa-rica/crc1.png' },
  { code: 'PAN', name: 'Panamá', folder: 'panamá', stickerCount: 20, type: 'country', flag_url: '/album/panamá/pan1.png' },
  { code: 'CZE', name: 'República Tcheca', folder: 'república-tcheca', stickerCount: 20, type: 'country', flag_url: '/album/república-tcheca/cze1.png' },
  { code: 'HUN', name: 'Hungria', folder: 'hungria', stickerCount: 20, type: 'country', flag_url: '/album/hungria/hun1.png' },
  { code: 'NZL', name: 'Nova Zelândia', folder: 'nova-zelândia', stickerCount: 20, type: 'country', flag_url: '/album/nova-zelândia/nzl1.png' },
  { code: 'ALG', name: 'Argélia', folder: 'argelia', stickerCount: 20, type: 'country', flag_url: '/album/argelia/alg1.png' },
]

// Mapeamento de código de país para prefixo de arquivo
export const COUNTRY_CODE_PREFIX: Record<string, string> = {
  'ARG': 'arg',
  'AUS': 'aus',
  'BEL': 'bel',
  'BRA': 'bra',
  'CAN': 'can',
  'CMR': 'cmr',
  'COL': 'col',
  'CRO': 'cro',
  'DEN': 'den',
  'ECU': 'ecu',
  'ENG': 'eng',
  'ESP': 'esp',
  'FRA': 'fra',
  'GER': 'ger',
  'GHA': 'gha',
  'NED': 'ned',
  'IRN': 'irn',
  'ITA': 'ita',
  'JPN': 'jpn',
  'KOR': 'kor',
  'MAR': 'mar',
  'MEX': 'mex',
  'NGA': 'nga',
  'NOR': 'nor',
  'PAR': 'par',
  'PER': 'per',
  'POL': 'pol',
  'POR': 'por',
  'QAT': 'qat',
  'KSA': 'ksa',
  'SEN': 'sen',
  'SRB': 'srb',
  'SUI': 'sui',
  'TUN': 'tun',
  'TUR': 'tur',
  'USA': 'usa',
  'URU': 'uru',
  'WAL': 'wal',
  'AUT': 'aut',
  'SWE': 'swe',
  'UKR': 'ukr',
  'VEN': 'ven',
  'CRC': 'crc',
  'PAN': 'pan',
  'CZE': 'cze',
  'HUN': 'hun',
  'NZL': 'nzl',
  'ALG': 'alg',
  'FWC': 'fwc',
  'LEG': 'leg',
  'ROK': 'rok',
  'CC': 'cc',
}

// Função para extrair o número da figurinha de um sticker_number string
function extractStickerNumber(stickerNumber: string): number {
  const match = stickerNumber.match(/\d+/)
  return match ? parseInt(match[0], 10) : 0
}

// Função para obter o código completo da figurinha (COL1, COL2, etc)
export function getStickerCode(countryCode: string, stickerNumber: number): string {
  const prefix = COUNTRY_CODE_PREFIX[countryCode]
  if (!prefix) return `${stickerNumber}`
  return `${prefix.toUpperCase()}${stickerNumber}`
}

// Função para obter o caminho da imagem de uma figurinha
export function getStickerImagePath(countryCode: string, stickerNumber: number): string {
  const prefix = COUNTRY_CODE_PREFIX[countryCode]
  const country = COUNTRY_ALBUMS.find(c => c.code === countryCode)
  
  if (!prefix || !country) {
    return '/album/placeholder.png'
  }
  
  return `/album/${country.folder}/${prefix}${stickerNumber}.png`
}

// Nova função para obter a imagem de um Player diretamente
export function getPlayerStickerImagePath(player: Player): string {
  // Se o player já tem uma image_url, use-a
  if (player.image_url) {
    return player.image_url
  }

  const teamCode = player.team?.code || ''
  const prefix = COUNTRY_CODE_PREFIX[teamCode]
  const country = COUNTRY_ALBUMS.find(c => c.code === teamCode)
  
  if (!prefix || !country) {
    return '/album/placeholder.png'
  }

  const stickerNum = extractStickerNumber(player.sticker_number)
  
  return `/album/${country.folder}/${prefix}${stickerNum}.png`
}

// Função para obter o caminho da imagem do ícone do país
export function getCountryIconPath(countryCode: string): string {
  const country = COUNTRY_ALBUMS.find(c => c.code === countryCode)
  
  if (country?.flag_url) {
    return country.flag_url
  }
  
  const prefix = COUNTRY_CODE_PREFIX[countryCode]
  if (!prefix || !country) {
    return '/album/placeholder.png'
  }
  
  // Fallback if flag_url not set
  return `/album/${country.folder}/${prefix}0.png`
}

// Função para verificar se um país tem imagens disponíveis
export function hasCountryImages(countryCode: string): boolean {
  return COUNTRY_ALBUMS.some(c => c.code === countryCode)
}

// Função para obter todos os países disponíveis
export function getAvailableCountries(): CountryAlbum[] {
  return COUNTRY_ALBUMS
}

// Função para obter países por tipo
export function getCountriesByType(type: 'country' | 'special'): CountryAlbum[] {
  return COUNTRY_ALBUMS.filter(c => c.type === type)
}
