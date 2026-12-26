import BuildOutlined from '@mui/icons-material/BuildOutlined'
import Code from '@mui/icons-material/Code'
import DevicesOutlined from '@mui/icons-material/DevicesOutlined'
import DirectionsCarOutlined from '@mui/icons-material/DirectionsCarOutlined'
import FavoriteBorder from '@mui/icons-material/FavoriteBorder'
import FlightOutlined from '@mui/icons-material/FlightOutlined'
import HomeOutlined from '@mui/icons-material/HomeOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import MoodOutlined from '@mui/icons-material/MoodOutlined'
import MovieOutlined from '@mui/icons-material/MovieOutlined'
import MusicNoteOutlined from '@mui/icons-material/MusicNoteOutlined'
import NewspaperOutlined from '@mui/icons-material/NewspaperOutlined'
import PaletteOutlined from '@mui/icons-material/PaletteOutlined'
import ParkOutlined from '@mui/icons-material/ParkOutlined'
import PetsOutlined from '@mui/icons-material/PetsOutlined'
import PhotoCameraOutlined from '@mui/icons-material/PhotoCameraOutlined'
import PodcastsOutlined from '@mui/icons-material/PodcastsOutlined'
import PublicOutlined from '@mui/icons-material/PublicOutlined'
import RestaurantOutlined from '@mui/icons-material/RestaurantOutlined'
import SavingsOutlined from '@mui/icons-material/SavingsOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import ScienceOutlined from '@mui/icons-material/ScienceOutlined'
import SecurityOutlined from '@mui/icons-material/SecurityOutlined'
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined'
import SmartDisplayOutlined from '@mui/icons-material/SmartDisplayOutlined'
import SportsEsportsOutlined from '@mui/icons-material/SportsEsportsOutlined'
import SportsSoccerOutlined from '@mui/icons-material/SportsSoccerOutlined'
import WbSunnyOutlined from '@mui/icons-material/WbSunnyOutlined'
import WorkOutlined from '@mui/icons-material/WorkOutlined'

/** The names are saved in the database, so a name must never change. */
export const CATEGORY_ICONS = {
  home: HomeOutlined,
  news: NewspaperOutlined,
  world: PublicOutlined,
  code: Code,
  design: PaletteOutlined,
  devices: DevicesOutlined,
  security: SecurityOutlined,
  build: BuildOutlined,
  science: ScienceOutlined,
  school: SchoolOutlined,
  books: MenuBookOutlined,
  work: WorkOutlined,
  money: SavingsOutlined,
  shopping: ShoppingCartOutlined,
  food: RestaurantOutlined,
  health: FavoriteBorder,
  sport: SportsSoccerOutlined,
  games: SportsEsportsOutlined,
  music: MusicNoteOutlined,
  podcasts: PodcastsOutlined,
  movies: MovieOutlined,
  video: SmartDisplayOutlined,
  photo: PhotoCameraOutlined,
  travel: FlightOutlined,
  cars: DirectionsCarOutlined,
  nature: ParkOutlined,
  pets: PetsOutlined,
  weather: WbSunnyOutlined,
  fun: MoodOutlined,
} as const
