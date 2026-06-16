import { Tabs, TabsContent, TabsList, TabsTrigger } from '@pixelore/react'

export const StatsPanel = () => (
  <Tabs defaultValue="stats" className="w-full max-w-md">
    <TabsList>
      <TabsTrigger value="stats">Stats</TabsTrigger>
      <TabsTrigger value="inventory">Inventory</TabsTrigger>
      <TabsTrigger value="skills">Skills</TabsTrigger>
    </TabsList>
    <TabsContent value="stats" className="text-po-fg">
      HP 50 · MP 12 · ATK 12 · DEF 8 · SPD 6
    </TabsContent>
    <TabsContent value="inventory" className="text-po-fg">
      3 potions · 1 grimoire · 1 hero stone
    </TabsContent>
    <TabsContent value="skills" className="text-po-fg">
      Fireball · Heal · Defend
    </TabsContent>
  </Tabs>
)

export const InventoryPanel = () => (
  <Tabs defaultValue="inventory" className="w-full max-w-md">
    <TabsList>
      <TabsTrigger value="stats">Stats</TabsTrigger>
      <TabsTrigger value="inventory">Inventory</TabsTrigger>
      <TabsTrigger value="skills">Skills</TabsTrigger>
    </TabsList>
    <TabsContent value="stats" className="text-po-fg">
      HP 50 · MP 12 · ATK 12 · DEF 8 · SPD 6
    </TabsContent>
    <TabsContent value="inventory" className="text-po-fg">
      3 potions · 1 grimoire · 1 hero stone
    </TabsContent>
    <TabsContent value="skills" className="text-po-fg">
      Fireball · Heal · Defend
    </TabsContent>
  </Tabs>
)
