import type { GrowthStage, PetId, PetReaction, EquippedAccessories } from '../../game/types'
import { PetRenderer } from './PetIllustrations'
export interface CompositePetRendererProps {
  id: PetId
  stage?: GrowthStage
  reaction?: PetReaction
  size?: number | string
  className?: string
  equippedAccessories?: EquippedAccessories | null
}
// One shared coordinate space: clothes follow the animated character.
export const CompositePetRenderer = (props: CompositePetRendererProps) => <PetRenderer {...props}/>
