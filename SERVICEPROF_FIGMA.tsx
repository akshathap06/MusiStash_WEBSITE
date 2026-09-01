import { useState } from "react";
import { ArrowLeft, MapPin, Star, Calendar, Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface Service {
  id: number;
  name: string;
  description: string;
  price: string;
  duration: string;
}

interface Review {
  id: number;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  date: string;
}

interface PortfolioItem {
  id: number;
  imageUrl: string;
  title: string;
}

interface ServiceProfileProps {
  username: string;
  userAvatar: string;
  location: string;
  rating: number;
  reviews: number;
  bio: string;
  services: Service[];
  reviewsList: Review[];
  portfolio: PortfolioItem[];
  onBack: () => void;
}

export function ServiceProfile({
  username,
  userAvatar,
  location,
  rating,
  reviews,
  bio,
  services,
  reviewsList,
  portfolio,
  onBack
}: ServiceProfileProps) {
  const [activeTab, setActiveTab] = useState("services");

  return (
    <div className="min-h-screen bg-black pb-24">
      {/* Header - matching MusiStash header size */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-800 bg-black px-4 py-3">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors"
        >
          <ArrowLeft size={24} />
          <span>Back</span>
        </button>
      </header>

      {/* Profile Info */}
      <div className="px-4 py-6 border-b border-gray-800">
        <div className="flex items-start gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={userAvatar} alt={username} />
            <AvatarFallback>{username[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-white mb-1">{username}</h2>
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <MapPin size={16} />
              <span>{location}</span>
            </div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1 text-yellow-500">
                <Star size={16} fill="currentColor" />
                <span className="text-white text-sm">{rating}</span>
              </div>
              <span className="text-gray-400 text-sm">({reviews} reviews)</span>
            </div>
            <Button className="w-full bg-white text-black hover:bg-gray-200">
              Message Provider
            </Button>
          </div>
        </div>
        <p className="text-gray-300 text-sm mt-4">{bio}</p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full rounded-none border-b border-gray-800 bg-black h-12 justify-start px-4">
          <TabsTrigger 
            value="services" 
            className="data-[state=active]:bg-transparent data-[state=active]:text-white data-[state=active]:border-b-2 data-[state=active]:border-white rounded-none text-gray-400"
          >
            Services
          </TabsTrigger>
          <TabsTrigger 
            value="reviews"
            className="data-[state=active]:bg-transparent data-[state=active]:text-white data-[state=active]:border-b-2 data-[state=active]:border-white rounded-none text-gray-400"
          >
            Reviews
          </TabsTrigger>
          <TabsTrigger 
            value="portfolio"
            className="data-[state=active]:bg-transparent data-[state=active]:text-white data-[state=active]:border-b-2 data-[state=active]:border-white rounded-none text-gray-400"
          >
            Portfolio
          </TabsTrigger>
        </TabsList>

        {/* Services Tab */}
        <TabsContent value="services" className="mt-0 px-4 py-6">
          <div className="space-y-4">
            {services.map((service) => (
              <Card key={service.id} className="bg-gray-900 border-gray-800">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="text-white mb-1">{service.name}</h4>
                      <p className="text-gray-400 text-sm mb-3">{service.description}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1 text-gray-400">
                          <Calendar size={16} />
                          <span>{service.duration}</span>
                        </div>
                        <Badge variant="secondary" className="bg-gray-800 text-white">
                          {service.price}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button className="w-full mt-3 bg-white text-black hover:bg-gray-200">
                    Book Service
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Reviews Tab */}
        <TabsContent value="reviews" className="mt-0 px-4 py-6">
          <Button className="w-full mb-6 bg-white text-black hover:bg-gray-200">
            <Plus size={18} className="mr-2" />
            Write a Review
          </Button>
          <div className="space-y-4">
            {reviewsList.map((review) => (
              <Card key={review.id} className="bg-gray-900 border-gray-800">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={review.userAvatar} alt={review.userName} />
                      <AvatarFallback>{review.userName[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-white">{review.userName}</p>
                        <span className="text-xs text-gray-400">{review.date}</span>
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            size={14} 
                            className={i < review.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-600"}
                          />
                        ))}
                      </div>
                      <p className="text-gray-300 text-sm">{review.comment}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Portfolio Tab */}
        <TabsContent value="portfolio" className="mt-0 px-4 py-6">
          <div className="grid grid-cols-2 gap-3">
            {portfolio.map((item) => (
              <div key={item.id} className="relative aspect-square bg-gray-900 rounded-lg overflow-hidden">
                <ImageWithFallback 
                  src={item.imageUrl} 
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                  <p className="text-white text-sm">{item.title}</p>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
