import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Users, Heart, TrendingUp } from "lucide-react"

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto mb-16 text-center">
        <h1 className="text-4xl font-bold mb-6">About Laundry Mithra</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Revolutionizing laundry services in Srivilliputhur and beyond with technology and convenience.
        </p>
      </div>

      {/* Our Story */}
      <div className="grid md:grid-cols-2 gap-10 items-center mb-20">
        <div>
          <h2 className="text-3xl font-bold mb-4">Our Story</h2>
          <div className="space-y-4 text-gray-600 dark:text-gray-400">
            <p>
              Laundry Mithra was founded in 2023 with a simple mission: to take the hassle out of laundry day for the
              people of Srivilliputhur and surrounding areas.
            </p>
            <p>
              The idea for Laundry Mithra came from MV Hareeswar Sarma, who recognized a gap in the market for a
              technology-enabled laundry service that could connect customers with local laundry providers in a
              seamless, user-friendly way.
            </p>
            <p>
              The word "Mithra" means friend in Tamil, and that's exactly what we aim to be - your friendly laundry
              assistant that makes clean clothes effortless.
            </p>
            <p>
              Today, Laundry Mithra has grown to partner with dozens of local laundry providers, serving hundreds of
              customers in and around Srivilliputhur.
            </p>
          </div>
        </div>
        <div className="relative h-80 rounded-lg overflow-hidden shadow-lg">
          <Image
            src="/placeholder.svg?height=500&width=600"
            alt="Laundry Mithra team"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>

      {/* Our Values */}
      <div className="mb-20">
        <h2 className="text-3xl font-bold mb-8 text-center">Our Values</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full mb-4">
                  <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">Customer First</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Everything we do is centered around providing the best possible experience for our customers.
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full mb-4">
                  <Heart className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">Quality Care</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  We treat every garment with care and attention to detail, ensuring that your clothes are handled
                  professionally.
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full mb-4">
                  <TrendingUp className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">Innovation</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  We continuously look for ways to improve our technology and services to make laundry even more
                  convenient.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Our Team */}
      <div className="mb-20">
        <h2 className="text-3xl font-bold mb-8 text-center">Meet Our Team</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="relative h-64 w-64 mx-auto rounded-full overflow-hidden mb-4 border-4 border-blue-100 dark:border-blue-900">
              <Image
                src="/placeholder.svg?height=300&width=300"
                alt="MV Hareeswar Sarma"
                fill
                className="object-cover"
              />
            </div>
            <h3 className="text-xl font-bold mb-1">MV Hareeswar Sarma</h3>
            <p className="text-blue-600 dark:text-blue-400 mb-2">Founder & CEO</p>
            <p className="text-gray-600 dark:text-gray-400 text-sm">mavillapallihareeswar@gmail.com</p>
          </div>
          <div className="text-center">
            <div className="relative h-64 w-64 mx-auto rounded-full overflow-hidden mb-4 border-4 border-blue-100 dark:border-blue-900">
              <Image src="/placeholder.svg?height=300&width=300" alt="Operations Lead" fill className="object-cover" />
            </div>
            <h3 className="text-xl font-bold mb-1">Gangadhar Reddy</h3>
            <p className="text-blue-600 dark:text-blue-400 mb-2">Operations Manager</p>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Oversees day-to-day laundry operations and quality control
            </p>
          </div>
          <div className="text-center">
            <div className="relative h-64 w-64 mx-auto rounded-full overflow-hidden mb-4 border-4 border-blue-100 dark:border-blue-900">
              <Image src="/placeholder.svg?height=300&width=300" alt="Tech Lead" fill className="object-cover" />
            </div>
            <h3 className="text-xl font-bold mb-1">Prem Kumar</h3>
            <p className="text-blue-600 dark:text-blue-400 mb-2">Technology Lead</p>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Manages our technology platform and continuous improvements
            </p>
          </div>
        </div>
      </div>

      {/* About the Project */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-8 mb-16">
        <h2 className="text-3xl font-bold mb-6 text-center">About the Project</h2>
        <div className="space-y-4 text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          <p>
            Laundry Mithra is a comprehensive platform that revolutionizes the traditional laundry experience by
            creating a Zomato/Swiggy-like marketplace for laundry services in Srivilliputhur.
          </p>
          <p>
            Our platform connects customers with local laundry service providers through a seamless digital interface.
            Users can easily select their clothes, choose preferred wash types, schedule convenient pickup times, and
            select from nearby laundry stores based on ratings and reviews.
          </p>
          <p>
            Key features include secure user authentication, detailed garment selection with wash preferences, flexible
            scheduling, real-time order tracking, multiple payment options, and a subscription model for regular users.
          </p>
          <p>
            The technology stack includes a React/Next.js frontend for a responsive user interface, Node.js backend APIs
            for business logic, and a secure database for storing user preferences, order history, and vendor
            information.
          </p>
          <p>
            Our mission is to make laundry day as effortless as possible while supporting local businesses and providing
            quality service to our community.
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Experience Laundry Mithra?</h2>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
          Join hundreds of satisfied customers in Srivilliputhur who've made laundry day stress-free.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/auth/register">
            <Button size="lg">Sign Up Now</Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline" size="lg">
              Contact Us
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

