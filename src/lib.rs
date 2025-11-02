use solana_program::{
    account_info::{next_account_info, AccountInfo},
    entrypoint,
    entrypoint::ProgramResult,
    msg,
    program_error::ProgramError,
    pubkey::Pubkey,
};

use borsh::{BorshDeserialize, BorshSerialize};

entrypoint!(process_instruction);

#[derive(BorshSerialize, BorshDeserialize, Debug)]
struct OnChainData {
    count: u32,
}

fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    _instruction_data: &[u8], // underscore to avoid unused warning
) -> ProgramResult {
    let accounts_iter = &mut accounts.iter();
    let data_account = next_account_info(accounts_iter)?;


    // if data_account.owner != program_id {
    //     msg!("Data account not owned by program");
    //     return Err(ProgramError::IncorrectProgramId);
    // }


    let mut data = data_account.try_borrow_mut_data()?; // bring out the data from the mut
    let mut counter = OnChainData::try_from_slice(&data)?;


    counter.count = if counter.count == 0 { 1 } else { counter.count * 2 };

    counter.serialize(&mut *data)?;

    msg!("Counter updated to {}", counter.count);

    Ok(())
}
