class UpdateSubscriptionCampaignDestination < ActiveRecord::Migration[7.1]
  def up
    execute <<~SQL
      UPDATE ad_campaigns
      SET destination_url = 'https://buy.stripe.com/bJe6oHaAbgFH8yEeL7bQY0m', updated_at = CURRENT_TIMESTAMP
      WHERE key = 'subscription' AND destination_url = 'https://buy.stripe.com/9B65kDcIjdtvg16cCZbQY04'
    SQL
  end

  def down
    execute <<~SQL
      UPDATE ad_campaigns
      SET destination_url = 'https://buy.stripe.com/9B65kDcIjdtvg16cCZbQY04', updated_at = CURRENT_TIMESTAMP
      WHERE key = 'subscription' AND destination_url = 'https://buy.stripe.com/bJe6oHaAbgFH8yEeL7bQY0m'
    SQL
  end
end
