import Link from "next/link"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function PricingPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h1 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Choose the plan that fits your laundry needs. All plans include free pickup and delivery in Srivilliputhur
          area.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Basic</CardTitle>
            <div className="text-4xl font-bold">
              ₹599<span className="text-sm font-normal text-gray-500 dark:text-gray-400">/month</span>
            </div>
            <CardDescription>Perfect for occasional laundry needs</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <ul className="space-y-2">
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>4 regular washes per month</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>Up to 5kg per wash</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>48-hour turnaround</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>Free pickup and delivery</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>Basic folding included</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Link href="/auth/register" className="w-full">
              <Button variant="outline" className="w-full">
                Subscribe
              </Button>
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col relative border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20">
          <div className="absolute top-0 right-0 px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-bl-lg rounded-tr-lg">
            Popular
          </div>
          <CardHeader>
            <CardTitle>Premium</CardTitle>
            <div className="text-4xl font-bold">
              ₹999<span className="text-sm font-normal text-gray-500 dark:text-gray-400">/month</span>
            </div>
            <CardDescription>Best for regular laundry needs</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <ul className="space-y-2">
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>8 regular washes per month</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>Up to 7kg per wash</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>24-hour turnaround</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>Free pickup and delivery</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>Folding and ironing included</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>1 premium dry clean item</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Link href="/auth/register" className="w-full">
              <Button className="w-full">Subscribe</Button>
            </Link>
          </CardFooter>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Family</CardTitle>
            <div className="text-4xl font-bold">
              ₹1,999<span className="text-sm font-normal text-gray-500 dark:text-gray-400">/month</span>
            </div>
            <CardDescription>Perfect for household laundry</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <ul className="space-y-2">
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>15 regular washes per month</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>Up to 10kg per wash</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>24-hour turnaround</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>Priority scheduling</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>Folding and premium ironing</span>
              </li>
              <li className="flex items-center">
                <Check className="h-4 w-4 mr-2 text-green-500" />
                <span>2 premium dry clean items</span>
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Link href="/auth/register" className="w-full">
              <Button variant="outline" className="w-full">
                Subscribe
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>

      <div className="mt-16 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-center">Individual Services Pricing</h2>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Item
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Regular Wash
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Dry Clean
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">Shirts/T-shirts</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹25</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹45</td>
                </tr>
                <tr className="bg-gray-50 dark:bg-gray-700/20">
                  <td className="px-6 py-4 whitespace-nowrap">Pants/Trousers</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹30</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹55</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">Saree</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹80</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹120</td>
                </tr>
                <tr className="bg-gray-50 dark:bg-gray-700/20">
                  <td className="px-6 py-4 whitespace-nowrap">Suit (2-piece)</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹100</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹180</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap">Bedsheet (Single)</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹40</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹70</td>
                </tr>
                <tr className="bg-gray-50 dark:bg-gray-700/20">
                  <td className="px-6 py-4 whitespace-nowrap">Curtains (per piece)</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹70</td>
                  <td className="px-6 py-4 whitespace-nowrap">₹120</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Have a special item or bulk order? Contact us for custom pricing.
          </p>
          <Link href="/contact">
            <Button variant="outline">Contact Us</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

