import { Tabs, TabsContent, TabsList, TabsTrigger } from '@pixelore/react'

export const Default = () => (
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

export const DisabledTab = () => (
  <Tabs defaultValue="open" className="w-full max-w-md">
    <TabsList>
      <TabsTrigger value="open">Open</TabsTrigger>
      <TabsTrigger value="locked" disabled>
        Locked
      </TabsTrigger>
    </TabsList>
    <TabsContent value="open" className="text-po-fg">
      Quest log available — the Locked tab cannot be selected.
    </TabsContent>
    <TabsContent value="locked" className="text-po-fg">
      Unreachable while disabled.
    </TabsContent>
  </Tabs>
)
