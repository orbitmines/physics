// The theories as text: read from their files on a server, put in by the bundler in a browser.
import G from '../physics/theories/G.ray'
import XOR from '../physics/theories/XOR.ray'
import XORXOR from '../physics/theories/XOR+XOR.ray'
const THEORIES: Record<string, string> = { G, XOR, 'XOR+XOR': XORXOR }
export default THEORIES
