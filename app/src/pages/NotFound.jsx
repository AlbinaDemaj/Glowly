import { Button } from "../components/ui";

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] items-center gap-10 py-16 md:grid-cols-2">
      <img src="./images/p30.webp" alt="A bottle of mist with water droplets" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
      <div>
        <p className="font-display text-8xl font-bold text-ocean">404</p>
        <h1 className="mt-2 font-display text-5xl font-semibold">This page evaporated</h1>
        <p className="mt-3 text-lg text-soft">Let's get you back to something hydrating.</p>
        <div className="mt-8 flex gap-3"><Button to="/">Home</Button><Button to="/shop" variant="outline">Shop</Button></div>
      </div>
    </div>
  );
}
