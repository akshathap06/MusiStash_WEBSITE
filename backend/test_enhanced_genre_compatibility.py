#!/usr/bin/env python3
"""
Test script for enhanced genre compatibility system
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from main import calculate_genre_compatibility

def test_genre_compatibility():
    """Test the enhanced genre compatibility system"""
    
    print("🎵 Testing Enhanced Genre Compatibility System\n")
    
    # Test cases with expected results
    test_cases = [
        {
            "name": "Exact Match",
            "genres1": ["hip hop", "rap"],
            "genres2": ["hip hop", "rap"],
            "expected_min": 0.9
        },
        {
            "name": "Hip-Hop Family",
            "genres1": ["trap", "drill"],
            "genres2": ["conscious hip hop", "boom bap"],
            "expected_min": 0.7
        },
        {
            "name": "Pop Family",
            "genres1": ["dance pop", "electropop"],
            "genres2": ["k-pop", "j-pop"],
            "expected_min": 0.6
        },
        {
            "name": "Rock Family",
            "genres1": ["alternative rock", "indie rock"],
            "genres2": ["hard rock", "metal"],
            "expected_min": 0.6
        },
        {
            "name": "Electronic Family",
            "genres1": ["house", "techno"],
            "genres2": ["trance", "dubstep"],
            "expected_min": 0.7
        },
        {
            "name": "R&B + Hip-Hop",
            "genres1": ["hip hop", "trap"],
            "genres2": ["rnb", "neo soul"],
            "expected_min": 0.3
        },
        {
            "name": "Pop + Electronic",
            "genres1": ["pop", "dance pop"],
            "genres2": ["electronic", "house"],
            "expected_min": 0.3
        },
        {
            "name": "Cultural Connections",
            "genres1": ["afrobeats", "amapiano"],
            "genres2": ["hip hop", "house"],
            "expected_min": 0.3
        },
        {
            "name": "World Music",
            "genres1": ["african music", "celtic"],
            "genres2": ["folk", "world"],
            "expected_min": 0.3
        },
        {
            "name": "Experimental",
            "genres1": ["noise", "industrial"],
            "genres2": ["electronic", "glitch"],
            "expected_min": 0.3
        },
        {
            "name": "No Match",
            "genres1": ["classical", "opera"],
            "genres2": ["trap", "drill"],
            "expected_min": 0.0
        }
    ]
    
    passed = 0
    total = len(test_cases)
    
    for test_case in test_cases:
        print(f"🧪 Testing: {test_case['name']}")
        print(f"   Genres 1: {test_case['genres1']}")
        print(f"   Genres 2: {test_case['genres2']}")
        
        result = calculate_genre_compatibility(test_case['genres1'], test_case['genres2'])
        
        print(f"   Result: {result:.3f}")
        print(f"   Expected Min: {test_case['expected_min']:.3f}")
        
        if result >= test_case['expected_min']:
            print("   ✅ PASS")
            passed += 1
        else:
            print("   ❌ FAIL")
        
        print()
    
    print(f"📊 Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! Enhanced genre compatibility system is working correctly.")
    else:
        print("⚠️  Some tests failed. Check the implementation.")
    
    return passed == total

def test_specific_artist_comparisons():
    """Test specific artist genre comparisons"""
    
    print("\n🎤 Testing Specific Artist Comparisons\n")
    
    artist_comparisons = [
        {
            "artist1": "Drake",
            "genres1": ["hip hop", "rap", "rnb"],
            "artist2": "Kendrick Lamar", 
            "genres2": ["hip hop", "rap", "conscious hip hop"],
            "expected_min": 0.7
        },
        {
            "artist1": "Taylor Swift",
            "genres1": ["pop", "country pop", "folk pop"],
            "artist2": "Ariana Grande",
            "genres2": ["pop", "dance pop", "rnb"],
            "expected_min": 0.5
        },
        {
            "artist1": "The Weeknd",
            "genres1": ["rnb", "pop", "alternative r&b"],
            "artist2": "Post Malone",
            "genres2": ["hip hop", "pop", "trap"],
            "expected_min": 0.2
        },
        {
            "artist1": "Dua Lipa",
            "genres1": ["pop", "dance pop", "electropop"],
            "artist2": "Lady Gaga",
            "genres2": ["pop", "dance pop", "art pop"],
            "expected_min": 0.7
        },
        {
            "artist1": "Travis Scott",
            "genres1": ["hip hop", "trap", "alternative hip hop"],
            "artist2": "Playboi Carti",
            "genres2": ["hip hop", "trap", "rage"],
            "expected_min": 0.8
        }
    ]
    
    passed = 0
    total = len(artist_comparisons)
    
    for comparison in artist_comparisons:
        print(f"🎵 {comparison['artist1']} vs {comparison['artist2']}")
        print(f"   {comparison['artist1']}: {comparison['genres1']}")
        print(f"   {comparison['artist2']}: {comparison['genres2']}")
        
        result = calculate_genre_compatibility(comparison['genres1'], comparison['genres2'])
        
        print(f"   Compatibility: {result:.3f}")
        print(f"   Expected Min: {comparison['expected_min']:.3f}")
        
        if result >= comparison['expected_min']:
            print("   ✅ PASS")
            passed += 1
        else:
            print("   ❌ FAIL")
        
        print()
    
    print(f"📊 Artist Comparison Results: {passed}/{total} tests passed")
    return passed == total

if __name__ == "__main__":
    print("🚀 Starting Enhanced Genre Compatibility Tests\n")
    
    # Run basic tests
    basic_tests_passed = test_genre_compatibility()
    
    # Run artist comparison tests
    artist_tests_passed = test_specific_artist_comparisons()
    
    print("\n" + "="*50)
    print("🎯 FINAL RESULTS")
    print("="*50)
    print(f"Basic Tests: {'✅ PASSED' if basic_tests_passed else '❌ FAILED'}")
    print(f"Artist Tests: {'✅ PASSED' if artist_tests_passed else '❌ FAILED'}")
    
    if basic_tests_passed and artist_tests_passed:
        print("\n🎉 All tests passed! The enhanced genre compatibility system is working correctly.")
        print("The bigger genre families are providing more accurate overlap detection.")
    else:
        print("\n⚠️  Some tests failed. The system may need adjustments.") 