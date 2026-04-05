import { CloudSun, Globe, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

export default function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-24 px-4 text-center"
    >
      <div className="relative mb-6">
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <CloudSun className="h-20 w-20 text-primary/60" strokeWidth={1.2} />
        </motion.div>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-2 -right-2"
        >
          <Globe className="h-10 w-10 text-muted-foreground/40" strokeWidth={1.2} />
        </motion.div>
      </div>
      <h2 className="text-2xl font-bold text-foreground mb-2">Track Weather Worldwide</h2>
      <p className="text-muted-foreground max-w-sm mb-6">
        Search for any city above to add it to your dashboard. Get real-time temperature, conditions, humidity, wind, and 7-day forecasts.
      </p>
      <div className="flex items-center gap-2 text-sm text-primary/70">
        <Plus className="h-4 w-4" />
        <span>Start by searching for a city</span>
      </div>
    </motion.div>
  );
}
