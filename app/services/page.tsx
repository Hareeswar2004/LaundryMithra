import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shirt, Droplet, Wind, Clock, ShieldCheck } from "lucide-react"

export default function ServicesPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-6">Our Services</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-12">
          Laundry Mithra offers a comprehensive range of laundry and dry cleaning services to meet all your fabric care
          needs.
        </p>

        <Tabs defaultValue="laundry" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="laundry">Regular Laundry</TabsTrigger>
            <TabsTrigger value="dry-cleaning">Dry Cleaning</TabsTrigger>
            <TabsTrigger value="specialized">Specialized Care</TabsTrigger>
          </TabsList>

          <TabsContent value="laundry" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center mb-2">
                  <Shirt className="h-6 w-6 mr-2 text-blue-600" />
                  <CardTitle>Regular Laundry Services</CardTitle>
                </div>
                <CardDescription>Professional washing, drying, and folding for everyday items</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Wash & Fold</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Your everyday clothes are washed, dried, and neatly folded, ready to go straight into your
                        wardrobe.
                      </p>
                      <p className="text-sm font-medium">Starting at ₹70/kg</p>
                    </div>
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Wash & Iron</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Complete service including washing, drying, and professional ironing for a crisp finish.
                      </p>
                      <p className="text-sm font-medium">Starting at ₹90/kg</p>
                    </div>
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Express Service</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Quick turnaround time for your laundry needs, available within 8 hours.
                      </p>
                      <p className="text-sm font-medium">Regular price + ₹100</p>
                    </div>
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Subscription Plans</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Regular weekly or monthly laundry plans at discounted rates.
                      </p>
                      <p className="text-sm font-medium">Up to 20% off regular prices</p>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/clothes-selection">
                  <Button>Get Started</Button>
                </Link>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="dry-cleaning" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center mb-2">
                  <Droplet className="h-6 w-6 mr-2 text-blue-600" />
                  <CardTitle>Dry Cleaning Services</CardTitle>
                </div>
                <CardDescription>Specialized cleaning for delicate fabrics and formal wear</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Formal Wear</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Professional dry cleaning for suits, formal dresses, and business attire.
                      </p>
                      <p className="text-sm font-medium">Starting at ₹250/piece</p>
                    </div>
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Traditional Wear</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Specialized care for sarees, sherwanis, and other traditional Indian attire.
                      </p>
                      <p className="text-sm font-medium">Starting at ₹350/piece</p>
                    </div>
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Winter Wear</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Dry cleaning service for jackets, coats, sweaters, and other winter clothing.
                      </p>
                      <p className="text-sm font-medium">Starting at ₹200/piece</p>
                    </div>
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Curtains & Linens</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Professional cleaning for home textiles including curtains, drapes, and bed linens.
                      </p>
                      <p className="text-sm font-medium">Custom pricing based on size</p>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/clothes-selection">
                  <Button>Get Started</Button>
                </Link>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="specialized" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center mb-2">
                  <ShieldCheck className="h-6 w-6 mr-2 text-blue-600" />
                  <CardTitle>Specialized Care Services</CardTitle>
                </div>
                <CardDescription>Advanced cleaning techniques for specific requirements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Stain Removal</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Specialized treatment for tough stains and marks on various fabrics.
                      </p>
                      <p className="text-sm font-medium">Starting at ₹150/item</p>
                    </div>
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Fabric Restoration</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Rejuvenate old or worn fabrics with our special restoration techniques.
                      </p>
                      <p className="text-sm font-medium">Custom pricing based on assessment</p>
                    </div>
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Wedding Gown Preservation</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Specialized cleaning and preservation for wedding attire.
                      </p>
                      <p className="text-sm font-medium">Starting at ₹1500</p>
                    </div>
                    <div className="border dark:border-gray-800 rounded-lg p-4">
                      <h3 className="font-medium mb-2">Eco-Friendly Cleaning</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Environmentally conscious cleaning using biodegradable detergents.
                      </p>
                      <p className="text-sm font-medium">10% premium on regular services</p>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/clothes-selection">
                  <Button>Get Started</Button>
                </Link>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-12 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-4">Our Quality Promise</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center text-center">
              <div className="bg-blue-100 dark:bg-blue-800 p-3 rounded-full mb-3">
                <Clock className="h-6 w-6 text-blue-600 dark:text-blue-300" />
              </div>
              <h3 className="font-medium mb-2">On-Time Service</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                We respect your time and ensure punctual pickup and delivery.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="bg-blue-100 dark:bg-blue-800 p-3 rounded-full mb-3">
                <Droplet className="h-6 w-6 text-blue-600 dark:text-blue-300" />
              </div>
              <h3 className="font-medium mb-2">Quality Products</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                We use premium detergents and cleaning agents for the best results.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="bg-blue-100 dark:bg-blue-800 p-3 rounded-full mb-3">
                <Wind className="h-6 w-6 text-blue-600 dark:text-blue-300" />
              </div>
              <h3 className="font-medium mb-2">Fresh Finish</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Your clothes return looking fresh, smelling great, and feeling soft.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

