class AdCampaign < ApplicationRecord
  CAMPAIGN_TYPES = %w[paid house].freeze

  DEFAULTS = {
    "bwi_deckhand_202611" => {
      name: "BWI Deckhand Recruitment",
      advertiser: "Brooklyn Workforce Innovations",
      campaign_type: "paid",
      destination_url: "https://qrco.de/bebvvd",
      starts_on: Date.new(2026, 10, 22),
      ends_on: Date.new(2026, 11, 30)
    },
    "bko_sunset_park_fund_202610" => {
      name: "Brooklyn Org Sunset Park Fund",
      advertiser: "Brooklyn Org",
      campaign_type: "paid",
      destination_url: "https://www.eventbrite.com/e/sunset-park-community-conversation-tickets-2003520131647",
      starts_on: Date.new(2026, 10, 27),
      ends_on: Date.new(2026, 11, 26)
    },
    "bko_sunset_park_fund_advisory_202611" => {
      name: "Brooklyn Org Sunset Park Fund Advisory Council Applications",
      advertiser: "Brooklyn Org",
      campaign_type: "paid",
      destination_url: "https://bcf.tfaforms.net/4946866",
      starts_on: Date.new(2026, 11, 22),
      ends_on: Date.new(2026, 12, 21)
    },
    "bko_sunset_park_fund_advisory_202612" => {
      name: "Brooklyn Org Sunset Park Fund Advisory Council Applications (updated deadline)",
      advertiser: "Brooklyn Org",
      campaign_type: "paid",
      destination_url: "https://bcf.tfaforms.net/4946866",
      starts_on: Date.new(2026, 12, 18),
      ends_on: Date.new(2027, 1, 26)
    },
    "beyondcare" => {
      name: "Beyond Care",
      advertiser: "Beyond Care Childcare Cooperative",
      campaign_type: "paid",
      destination_url: "https://beyondcare.coop/"
    },
    "ymca" => {
      name: "YMCA",
      advertiser: "YMCA of Greater New York",
      campaign_type: "paid",
      destination_url: "https://ymcanyc.org/join"
    },
    "youngdancers" => {
      name: "Young Dancers in Repertory",
      advertiser: "Young Dancers in Repertory",
      campaign_type: "paid",
      destination_url: "https://youngdancersinrep.org/center-for-dance-studies-2/"
    },
    "birthday" => {
      name: "Sunset Post 1st Birthday",
      advertiser: "The Sunset Post",
      campaign_type: "house",
      destination_url: "https://givebutter.com/sunsetpost",
      active: false
    },
    "subscription" => {
      name: "Sunset Post subscription",
      advertiser: "The Sunset Post",
      campaign_type: "house",
      destination_url: "https://buy.stripe.com/9B65kDcIjdtvg16cCZbQY04"
    },
    "venmo" => {
      name: "Support local journalism",
      advertiser: "The Sunset Post",
      campaign_type: "house"
    },
    "newsletter" => {
      name: "Email newsletter",
      advertiser: "The Sunset Post",
      campaign_type: "house"
    },
    "localreach" => {
      name: "Advertise with the Sunset Post",
      advertiser: "The Sunset Post",
      campaign_type: "house"
    }
  }.freeze

  has_many :ad_events, dependent: :destroy

  validates :key, :name, :campaign_type, presence: true
  validates :key, uniqueness: true
  validates :campaign_type, inclusion: { in: CAMPAIGN_TYPES }

  def self.resolve_default(key)
    normalized_key = key.to_s.strip.downcase
    attributes = DEFAULTS[normalized_key]
    return unless attributes

    find_by(key: normalized_key) || create!(attributes.merge(key: normalized_key))
  rescue ActiveRecord::RecordNotUnique, ActiveRecord::RecordInvalid
    find_by(key: normalized_key)
  end

  def running_on?(date = Date.current)
    active? &&
      (starts_on.blank? || starts_on <= date) &&
      (ends_on.blank? || ends_on >= date)
  end
end
