import ShoppingCart from '~icons/ph/shopping-cart-light';
import Basket from '~icons/ph/basket-light';
import Storefront from '~icons/ph/storefront-light';
import Coffee from '~icons/ph/coffee-light';
import Hamburger from '~icons/ph/hamburger-light';
import Pizza from '~icons/ph/pizza-light';
import ForkKnife from '~icons/ph/fork-knife-light';
import Bread from '~icons/ph/bread-light';
import Wine from '~icons/ph/wine-light';
import BeerBottle from '~icons/ph/beer-bottle-light';
import IceCream from '~icons/ph/ice-cream-light';
import Carrot from '~icons/ph/carrot-light';
import GasPump from '~icons/ph/gas-pump-light';
import Car from '~icons/ph/car-light';
import Train from '~icons/ph/train-light';
import Airplane from '~icons/ph/airplane-light';
import Bicycle from '~icons/ph/bicycle-light';
import Bed from '~icons/ph/bed-light';
import Suitcase from '~icons/ph/suitcase-light';
import Pill from '~icons/ph/pill-light';
import FirstAidKit from '~icons/ph/first-aid-kit-light';
import Tooth from '~icons/ph/tooth-light';
import Eyeglasses from '~icons/ph/eyeglasses-light';
import Barbell from '~icons/ph/barbell-light';
import Scissors from '~icons/ph/scissors-light';
import TShirt from '~icons/ph/t-shirt-light';
import Dress from '~icons/ph/dress-light';
import Sneaker from '~icons/ph/sneaker-light';
import Handbag from '~icons/ph/handbag-light';
import Watch from '~icons/ph/watch-light';
import Diamond from '~icons/ph/diamond-light';
import Sparkle from '~icons/ph/sparkle-light';
import Flower from '~icons/ph/flower-light';
import Plant from '~icons/ph/plant-light';
import PawPrint from '~icons/ph/paw-print-light';
import BookOpen from '~icons/ph/book-open-light';
import FilmSlate from '~icons/ph/film-slate-light';
import Popcorn from '~icons/ph/popcorn-light';
import MusicNotes from '~icons/ph/music-notes-light';
import GameController from '~icons/ph/game-controller-light';
import Ticket from '~icons/ph/ticket-light';
import House from '~icons/ph/house-light';
import Hammer from '~icons/ph/hammer-light';
import PaintBrush from '~icons/ph/paint-brush-light';
import Lightbulb from '~icons/ph/lightbulb-light';
import Couch from '~icons/ph/couch-light';
import Baby from '~icons/ph/baby-light';
import Gift from '~icons/ph/gift-light';
import Tag from '~icons/ph/tag-light';
import Star from '~icons/ph/star-light';
import Heart from '~icons/ph/heart-light';
import Crown from '~icons/ph/crown-light';
import DeviceMobile from '~icons/ph/device-mobile-light';
import Laptop from '~icons/ph/laptop-light';
import Television from '~icons/ph/television-light';
import Camera from '~icons/ph/camera-light';
import CreditCard from '~icons/ph/credit-card-light';
import Bank from '~icons/ph/bank-light';

export const CARD_ICONS = {
	'shopping-cart': { label: 'Groceries', component: ShoppingCart },
	basket: { label: 'Market', component: Basket },
	storefront: { label: 'Shop', component: Storefront },
	coffee: { label: 'Coffee', component: Coffee },
	hamburger: { label: 'Burgers', component: Hamburger },
	pizza: { label: 'Pizza', component: Pizza },
	'fork-knife': { label: 'Restaurant', component: ForkKnife },
	bread: { label: 'Bakery', component: Bread },
	wine: { label: 'Wine', component: Wine },
	'beer-bottle': { label: 'Beer', component: BeerBottle },
	'ice-cream': { label: 'Ice cream', component: IceCream },
	carrot: { label: 'Produce', component: Carrot },
	'gas-pump': { label: 'Fuel', component: GasPump },
	car: { label: 'Car', component: Car },
	train: { label: 'Train', component: Train },
	airplane: { label: 'Travel', component: Airplane },
	bicycle: { label: 'Bike', component: Bicycle },
	bed: { label: 'Hotel', component: Bed },
	suitcase: { label: 'Luggage', component: Suitcase },
	pill: { label: 'Pharmacy', component: Pill },
	'first-aid-kit': { label: 'Health', component: FirstAidKit },
	tooth: { label: 'Dentist', component: Tooth },
	eyeglasses: { label: 'Optician', component: Eyeglasses },
	barbell: { label: 'Gym', component: Barbell },
	scissors: { label: 'Hair', component: Scissors },
	't-shirt': { label: 'Clothing', component: TShirt },
	dress: { label: 'Fashion', component: Dress },
	sneaker: { label: 'Shoes', component: Sneaker },
	handbag: { label: 'Bags', component: Handbag },
	watch: { label: 'Watches', component: Watch },
	diamond: { label: 'Jewelry', component: Diamond },
	sparkle: { label: 'Beauty', component: Sparkle },
	flower: { label: 'Flowers', component: Flower },
	plant: { label: 'Garden', component: Plant },
	'paw-print': { label: 'Pets', component: PawPrint },
	'book-open': { label: 'Books', component: BookOpen },
	'film-slate': { label: 'Cinema', component: FilmSlate },
	popcorn: { label: 'Snacks', component: Popcorn },
	'music-notes': { label: 'Music', component: MusicNotes },
	'game-controller': { label: 'Games', component: GameController },
	ticket: { label: 'Tickets', component: Ticket },
	house: { label: 'Home', component: House },
	hammer: { label: 'Hardware', component: Hammer },
	'paint-brush': { label: 'Art', component: PaintBrush },
	lightbulb: { label: 'Lighting', component: Lightbulb },
	couch: { label: 'Furniture', component: Couch },
	baby: { label: 'Baby', component: Baby },
	gift: { label: 'Gifts', component: Gift },
	tag: { label: 'Deals', component: Tag },
	star: { label: 'Favorite', component: Star },
	heart: { label: 'Love', component: Heart },
	crown: { label: 'Premium', component: Crown },
	'device-mobile': { label: 'Phone', component: DeviceMobile },
	laptop: { label: 'Electronics', component: Laptop },
	television: { label: 'TV', component: Television },
	camera: { label: 'Camera', component: Camera },
	'credit-card': { label: 'Payment', component: CreditCard },
	bank: { label: 'Bank', component: Bank }
};

export type CardIcon = keyof typeof CARD_ICONS;

export function isCardIcon(value: unknown): value is CardIcon {
	return typeof value === 'string' && Object.hasOwn(CARD_ICONS, value);
}
