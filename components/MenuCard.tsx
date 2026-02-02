
import React from 'react';
import { BAKERY_COLORS } from '../constants';

interface MenuItemProps {
  name: string;
  price: string;
  description?: string;
}

const MenuItem: React.FC<MenuItemProps> = ({ name, price, description }) => (
  <div className="flex justify-between items-start mb-4 border-b border-stone-100 pb-2 hover:bg-stone-50 transition-colors px-2 rounded group">
    <div>
      <h4 className="font-bold text-stone-900 group-hover:text-[#2b1d0e]">{name}</h4>
      {description && <p className="text-sm text-stone-500 italic">{description}</p>}
    </div>
    <span className="font-extrabold text-[#c5a059]">{price}</span>
  </div>
);

const MenuCard: React.FC = () => {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl border border-stone-200 max-h-[85vh] overflow-y-auto">
      <div className="mb-8 text-center">
        <h2 className="font-brand text-3xl text-[#2b1d0e] uppercase tracking-tight font-black">Our Menu</h2>
        <div className="w-16 h-1 bg-[#c5a059] mx-auto mt-2 rounded-full"></div>
      </div>
      
      <section className="mb-10">
        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#c5a059] mb-4 border-b border-stone-100 pb-2">Custom Cakes</h3>
        <MenuItem name="Exotic Mix Fruit" price="$25+" description="Tropical fusion of seasonal fruits" />
        <MenuItem name="Rasmalai Mango" price="$35+" description="The ultimate Indian fusion dessert" />
        <MenuItem name="Gulab Jamun Cake" price="$35+" description="Decadent and unique celebration cake" />
        <MenuItem name="Chocolate Hazelnut" price="$35+" description="Smooth Belgian chocolate & roasted nuts" />
        <p className="text-[10px] uppercase font-bold text-stone-400 mt-4 tracking-widest text-center">Available in Mini, Small, Med, Large, XL</p>
      </section>

      <section className="mb-10">
        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#c5a059] mb-4 border-b border-stone-100 pb-2">Dessert Shooters</h3>
        <MenuItem name="Mango Motichur" price="$5.00" />
        <MenuItem name="Strawberry Kalakand" price="$5.00" />
        <MenuItem name="Lotus Cheesecake Jars" price="$5.50" />
        <MenuItem name="Rasmalai Cup" price="$5.00" />
      </section>

      <section className="mb-4">
        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#c5a059] mb-4 border-b border-stone-100 pb-2">Savory Snacks</h3>
        <MenuItem name="Pani Puri (6 pcs)" price="$8.00" />
        <MenuItem name="Kati Roll (Veg/Chicken)" price="$9-11" />
        <MenuItem name="Pav Bhaji" price="$14.00" />
        <MenuItem name="Live Sandwich" price="$8.00" />
      </section>
      
      <div className="mt-8 pt-6 border-t border-stone-100 text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-300">Freshly Baked in Southlake, TX</p>
      </div>
    </div>
  );
};

export default MenuCard;
