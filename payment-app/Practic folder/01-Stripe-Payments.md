# Stripe Payments Implementation Guide

**Component:** `src/components/CheckoutForm.jsx`

This component handles adding money to the wallet using a credit card via Stripe. 

## Key Interview Questions & Answers

### 1. "Can you show me the code for the Stripe payment component?"
Show them `CheckoutForm.jsx`. Explain that it uses two hooks from `@stripe/react-stripe-js`:
- `useStripe()`: Gives access to the Stripe instance to confirm payments.
- `useElements()`: Gives access to the securely mounted input fields (like the Card Element).

### 2. "Explain what happens when we click the 'Pay ₹[amount]' button."
Walk through the `handleSubmit` function in `CheckoutForm.jsx`:

```javascript
const handleSubmit = async (event) => {
    event.preventDefault(); // Prevent page reload
    setProcessing(true);

    try {
      // 1. Create payment intent on the backend
      const { data: { clientSecret } } = await axios.post(`${API_URL}/stripe/create-payment-intent`, {
        amount
      }, ...);

      // 2. Confirm card payment directly with Stripe securely
      const payload = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        }
      });

      // 3. Payment succeeded! Tell the backend to update our balance
      await axios.post(`${API_URL}/stripe/confirm-payment`, ...);

      // 4. Update the UI locally for an instant response
      await addTransaction({
          name: 'Wallet Deposit via Card',
          // ...
      });
    } catch (err) {
      // Handle errors
    }
}
```

**Step-by-step Explanation:**
1. **Prevent Default:** It stops the form from submitting in the traditional HTML way.
2. **Backend Intent:** It makes an Axios POST request to our backend (`/stripe/create-payment-intent`) with the `amount`. The backend securely talks to Stripe to declare its intention to charge this amount and returns a `clientSecret`.
3. **Confirm Payment:** We call `stripe.confirmCardPayment` using that `clientSecret` and the `CardElement` data. *Crucially, the actual credit card details go straight to Stripe's servers from the client's browser; they never touch our server, ensuring PCI compliance.*
4. **Backend Update:** If Stripe says the payment was successful, we make another call to our backend (`/stripe/confirm-payment`) so our database updates the user's balance.
5. **UI Update:** Finally, we use our `addTransaction` context function to instantly show the new transaction in the user's history without needing to refresh the page.

### 3. "How do you style the Stripe input field to match our app?"
Explain the `cardStyle` object passed to the `<CardElement>`:
Stripe injects an iframe for security, so we can't style it directly with standard CSS classes. Instead, we pass an `options` object with a `style` property where we define fonts, colors, and placeholder styles so it blends seamlessly into the `f9fafb` background container.
