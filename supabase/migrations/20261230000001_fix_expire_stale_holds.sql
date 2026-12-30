-- Expiring a booking already releases its room allocations through bookings_status_sync.
-- Updating those allocations again in the same data-modifying CTE causes SQLSTATE 27000
-- and prevents room_type_availability (and therefore /book) from completing.
create or replace function public.expire_stale_holds()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare n integer;
begin
  -- Let sync_allocation_with_status be the only writer of the affected allocations.
  update public.bookings
     set reservation_status = 'expired'
   where reservation_status = 'pending'
     and payment_status = 'unpaid'
     and hold_expires_at is not null
     and hold_expires_at < now();
  -- Return the number of bookings expired, including any without an allocation.
  get diagnostics n = row_count;
  return n;
end;
$$;
