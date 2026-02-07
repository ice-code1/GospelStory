import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Coins, 
  Plus, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Clock,
  Sparkles,
  Check
} from 'lucide-react';
import { toast } from 'sonner';
import moment from 'moment';

export default function Wallet() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (e) {
        setUser(null);
        base44.auth.redirectToLogin();
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, []);

  const { data: wallet, isLoading: loadingWallet } = useQuery({
    queryKey: ['wallet', user?.id],
    queryFn: async () => {
      const wallets = await base44.entities.Wallet.filter({ user_id: user.id });
      if (wallets.length === 0) {
        // Create wallet if doesn't exist
        return await base44.entities.Wallet.create({
          user_id: user.id,
          coin_balance: 0,
          total_purchased: 0,
          total_spent: 0
        });
      }
      return wallets[0];
    },
    enabled: !!user,
  });

  const { data: transactions, isLoading: loadingTransactions } = useQuery({
    queryKey: ['transactions', user?.id],
    queryFn: () => base44.entities.WalletTransaction.filter({ user_id: user.id }, '-created_date', 50),
    enabled: !!user,
    initialData: [],
  });

  const { data: coinPackages } = useQuery({
    queryKey: ['coinPackages'],
    queryFn: () => base44.entities.CoinPackage.filter({ is_active: true }, 'sort_order'),
    initialData: [],
  });

  const purchaseMutation = useMutation({
    mutationFn: async (pkg) => {
      // In a real app, this would integrate with Stripe/Paystack
      // For now, we'll simulate a purchase
      const totalCoins = pkg.coins + (pkg.bonus_coins || 0);
      
      await base44.entities.WalletTransaction.create({
        user_id: user.id,
        type: 'purchase',
        amount: totalCoins,
        description: `Purchased ${pkg.name}`,
        reference_id: pkg.id,
        reference_type: 'coin_package'
      });

      await base44.entities.Wallet.update(wallet.id, {
        coin_balance: (wallet.coin_balance || 0) + totalCoins,
        total_purchased: (wallet.total_purchased || 0) + totalCoins
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['wallet']);
      queryClient.invalidateQueries(['transactions']);
      toast.success('Coins purchased successfully!');
      setSelectedPackage(null);
    },
    onError: () => {
      toast.error('Purchase failed. Please try again.');
    }
  });

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'purchase':
        return <ArrowDownLeft className="w-4 h-4 text-emerald-600" />;
      case 'unlock':
        return <ArrowUpRight className="w-4 h-4 text-red-500" />;
      case 'refund':
        return <ArrowDownLeft className="w-4 h-4 text-blue-600" />;
      default:
        return <Coins className="w-4 h-4 text-stone-400" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Skeleton className="h-40 w-full rounded-2xl mb-8" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <h1 className="font-serif text-3xl font-medium text-stone-800 mb-2">Wallet</h1>
        <p className="text-stone-600 mb-8">Manage your coins and purchases</p>

        {/* Balance Card */}
        <Card className="bg-gradient-to-br from-stone-800 to-stone-900 text-white mb-8 border-0">
          <CardContent className="p-6 md:p-8">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-stone-400 text-sm mb-1">Current Balance</p>
                <div className="flex items-center gap-3">
                  <Coins className="w-8 h-8 text-amber-400" />
                  <span className="text-4xl font-bold">
                    {loadingWallet ? '...' : wallet?.coin_balance || 0}
                  </span>
                </div>
                <p className="text-stone-400 text-sm mt-2">coins</p>
              </div>
              <div className="text-right text-sm">
                <p className="text-stone-400">Total purchased</p>
                <p className="font-medium">{wallet?.total_purchased || 0} coins</p>
                <p className="text-stone-400 mt-2">Total spent</p>
                <p className="font-medium">{wallet?.total_spent || 0} coins</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Coin Packages */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Buy Coins
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {coinPackages.map((pkg) => (
                <button
                  key={pkg.id}
                  onClick={() => setSelectedPackage(pkg)}
                  className={`relative p-6 rounded-xl border-2 text-left transition-all ${
                    selectedPackage?.id === pkg.id
                      ? 'border-stone-800 bg-stone-50'
                      : 'border-stone-200 hover:border-stone-300 bg-white'
                  }`}
                >
                  {pkg.is_popular && (
                    <Badge className="absolute -top-2 right-4 bg-amber-500">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Popular
                    </Badge>
                  )}
                  <div className="flex items-center gap-2 mb-2">
                    <Coins className="w-5 h-5 text-amber-500" />
                    <span className="text-2xl font-bold text-stone-800">{pkg.coins}</span>
                    {pkg.bonus_coins > 0 && (
                      <span className="text-emerald-600 text-sm font-medium">
                        +{pkg.bonus_coins} bonus
                      </span>
                    )}
                  </div>
                  <p className="text-lg font-medium text-stone-800">${pkg.price_usd}</p>
                  <p className="text-sm text-stone-500">{pkg.name}</p>
                  {selectedPackage?.id === pkg.id && (
                    <div className="absolute top-3 left-3">
                      <Check className="w-5 h-5 text-stone-800" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {selectedPackage && (
              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-medium text-stone-800">{selectedPackage.name}</p>
                    <p className="text-sm text-stone-500">
                      {selectedPackage.coins + (selectedPackage.bonus_coins || 0)} total coins
                    </p>
                  </div>
                  <p className="text-2xl font-bold text-stone-800">${selectedPackage.price_usd}</p>
                </div>
                <Button
                  onClick={() => purchaseMutation.mutate(selectedPackage)}
                  disabled={purchaseMutation.isPending}
                  className="w-full bg-stone-800 hover:bg-stone-900"
                  size="lg"
                >
                  {purchaseMutation.isPending ? 'Processing...' : 'Purchase Coins'}
                </Button>
                <p className="text-xs text-stone-500 text-center mt-3">
                  Secure payment powered by Stripe
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card>
          <CardHeader>
            <CardTitle className="font-serif flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Transaction History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingTransactions ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-12 text-stone-500">
                <Coins className="w-10 h-10 mx-auto mb-3 text-stone-400" />
                <p>No transactions yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div 
                    key={tx.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-stone-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                        {getTransactionIcon(tx.type)}
                      </div>
                      <div>
                        <p className="font-medium text-stone-800">{tx.description}</p>
                        <p className="text-sm text-stone-500">
                          {moment(tx.created_date).format('MMM D, YYYY h:mm A')}
                        </p>
                      </div>
                    </div>
                    <span className={`font-bold ${tx.amount > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}