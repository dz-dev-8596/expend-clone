# مخطط قاعدة البيانات — Database Schema (IndexedDB / Dexie.js)

الجداول الرئيسية في قاعدة `ExpendCloneDB`:
1. `wallets` (`id`, `name`, `type`, `balance`, `currency`, `gradient`, `icon`, `createdAt`)
2. `categories` (`id`, `name`, `type`, `icon`, `color`, `bgColor`)
3. `transactions` (`id`, `title`, `amount`, `type`, `categoryId`, `walletId`, `toWalletId`, `date`, `time`, `notes`, `tags`, `createdAt`)
4. `budgets` (`id`, `categoryId`, `name`, `limitAmount`, `period`, `tempAdjustment`, `createdAt`)
5. `goals` (`id`, `name`, `targetAmount`, `currentAmount`, `targetDate`, `color`)
6. `debts` (`id`, `person`, `type`, `amount`, `paidAmount`, `dueDate`, `notes`)
7. `templates` (`id`, `title`, `amount`, `type`, `categoryId`, `walletId`, `notes`, `tags`)
8. `planned` (`id`, `title`, `amount`, `type`, `categoryId`, `walletId`, `frequency`, `nextDate`, `isInstallment`, `paidCount`, `totalCount`)
9. `settings` (`key`, `value`)
