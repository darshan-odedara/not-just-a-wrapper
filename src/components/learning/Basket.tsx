import { useState } from 'react';

export default function Basket() {
  const [price, setPrice] = useState(2);
  return (
    <section className="study-check" aria-label="Basket calculator">
      <div className="eyebrow">Change one price</div>
      <p>Three apples cost ₹1 each. What will the bill be if each of four oranges costs ₹3?</p>
      <label>
        Price per orange · ₹{price}
        <input
          className="w-full"
          type="range"
          min={1}
          max={6}
          value={price}
          onChange={(e) => setPrice(e.currentTarget.valueAsNumber)}
        />
      </label>
      <div className="basket-bar" aria-hidden="true">
        <span style={{ width: (100 * 3) / 27 + '%' }}></span>
        <span style={{ width: (100 * 4 * price) / 27 + '%' }}></span>
      </div>
      <p aria-live="polite">
        Apples ₹3 + oranges (4 × ₹{price}) = <strong>₹{3 + 4 * price}</strong>
      </p>
      <button className="button" onClick={() => setPrice(2)}>
        Reset price
      </button>
    </section>
  );
}
